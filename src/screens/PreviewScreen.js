import React, { useState, useRef } from 'react';
import { View, Image, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Text, Alert, Platform } from 'react-native';
import ViewShot from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';
import CustomButton from '../components/CustomButton';
import { FILTERS } from '../utils/filters';

export default function PreviewScreen({ route, navigation }) {
  const { photoUri } = route.params;
  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0]);
  const viewShotRef = useRef(null);
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();

  const handleSave = async () => {
    try {
      if (Platform.OS !== 'web') {
        if (permissionResponse?.status !== 'granted') {
          const { status } = await requestPermission();
          if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please allow access to save photos to your gallery.');
            return;
          }
        }
      }

      // Capture the styled view
      const uri = await viewShotRef.current.capture();
      
      if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.download = 'photo_booth_capture.jpg';
        link.href = uri;
        link.click();
        Alert.alert('Success', 'Photo downloaded!');
      } else {
        // Save it
        await MediaLibrary.saveToLibraryAsync(uri);
        Alert.alert('Success', 'Photo saved to gallery!');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save photo.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.imageContainer}>
        {/* We use ViewShot to capture the image + the color overlay */}
        <ViewShot ref={viewShotRef} options={{ format: 'jpg', quality: 0.9 }} style={styles.viewShot}>
          <Image source={{ uri: photoUri }} style={styles.image} />
          <View pointerEvents="none" style={[styles.overlay, { backgroundColor: selectedFilter.color }]} />
        </ViewShot>
      </View>

      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTERS.map((filter) => (
            <TouchableOpacity 
              key={filter.id} 
              style={[
                styles.filterTarget,
                selectedFilter.id === filter.id && styles.filterTargetSelected
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <View style={[styles.filterPreview, { backgroundColor: filter.color }]} />
              <Text style={styles.filterText}>{filter.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.actions}>
        <CustomButton 
          title="Retake" 
          variant="secondary"
          onPress={() => navigation.goBack()} 
          style={styles.actionBtn}
        />
        <CustomButton 
          title="Save Photo" 
          onPress={handleSave} 
          style={styles.actionBtn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  imageContainer: {
    flex: 1,
    margin: 20,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  viewShot: {
    flex: 1,
  },
  image: {
    flex: 1,
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  filterSection: {
    height: 100,
    justifyContent: 'center',
  },
  filterScroll: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  filterTarget: {
    alignItems: 'center',
    marginRight: 20,
    opacity: 0.6,
  },
  filterTargetSelected: {
    opacity: 1,
  },
  filterPreview: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#fff',
    marginBottom: 8,
  },
  filterText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    paddingBottom: 40,
  },
  actionBtn: {
    flex: 1,
    marginHorizontal: 10,
  }
});
