import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import CourseCard from '../../component/CourseCard';
import { useCourses } from '../../provider/CourseProvider';
import Header from '../../component/Header';

const Student = ({ navigation }) => {
  const {loading,courses,getData} = useCourses()
  return (
   <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F3FF" />

      <Header title="Home" />

      {loading ? (
        <ActivityIndicator size="large" color="#5B21B6" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          // 3. Yahan state array (courses) pass karein, function nahi
          data={courses}
          onRefresh={getData}
          refreshing={loading}
          keyExtractor={(item, index) => item.course_id ? item.course_id.toString() : index.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.hello}>Hello, Student 👋</Text>
              <Text style={styles.subtitle}>
                Are You Ready For Learning Something New ?
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <CourseCard
             {...item}
              onEnroll={() => {console.log("Clicked Course ID:", item.id);
                navigation.navigate('CourseDetail',{id:item.course_id} )} 
              }/>
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default Student;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F5F3FF',
  },
  list: {
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  hello: {
    fontSize: 28,
    fontWeight: '800',
    color: '#5B21B6',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
});













