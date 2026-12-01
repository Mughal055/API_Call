import React, { useState, useEffect, createContext, useContext } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Screens
import Login from '../auth/Login';
import SignUp from '../auth/SignUp';
import CourseDetail from '../main/course/CourseDetail';
import CourseList from '../main/course/CourseList';
import StuBottomNav from './StuBottomNav';
import AdminBottomNav from './AdminBottomNav';
import { CourseProvider } from '../provider/CourseProvider';
import Verify from '../auth/Verify';

const Stack = createNativeStackNavigator();

// 1. Auth Context banayein taake kisi bhi screen se login/logout control ho sakay
export const AuthContext = createContext();

const Index = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);
  const [userRole, setUserRole] = useState(null);

  // 2. Auth Context ke functions define karein
  const authContext = React.useMemo(() => ({
    signIn: async (token, role) => {
      try {
        await AsyncStorage.setItem('userToken', token);
        await AsyncStorage.setItem('userRole', role);
      } catch (e) {
        console.log(e);
      }
      setUserToken(token);
      setUserRole(role);
    },
    signOut: async () => {
      try {
        await AsyncStorage.multiRemove(['userToken', 'userRole', 'userPhone', 'userImage']);
      } catch (e) {
        console.log(e);
      }
      setUserToken(null);
      setUserRole(null);
    },
  }), []);

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        const role = await AsyncStorage.getItem('userRole');
        setUserToken(token);
        setUserRole(role);
      } catch (e) {
        console.log('Failed to load session', e);
      } finally {
        setIsLoading(false);
      }
    };

    checkUserSession();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={authContext}>
      <CourseProvider>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {userToken == null ? (
            // Agar user logged in nahi hai, to sirf ye screens dikhein gi
            <>
              <Stack.Screen name="CourseList" component={CourseList} />
              <Stack.Screen name="Login" component={Login} />
              <Stack.Screen name="SignUp" component={SignUp} />
              <Stack.Screen name="Verify" component={Verify} />
            </>
          ) : (
            // Agar user logged in hai, to role ke hisab se bottom nav dikhegi
            <>
              {userRole === 'admin' ? (
                <Stack.Screen name="AdminBottomNav" component={AdminBottomNav} />
                // <Stack.Screen name="AdminCourses" component={AdminCourses} />
              ) : (
                <Stack.Screen name="StuBottomNav" component={StuBottomNav} />
              )}
              <Stack.Screen name="CourseDetail" component={CourseDetail} />
            </>
          )}
        </Stack.Navigator>
      </CourseProvider>
    </AuthContext.Provider>
  );
};

export default Index;

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3e8ff',
  },
});