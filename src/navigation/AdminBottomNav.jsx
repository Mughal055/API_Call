import React from 'react'
import { View, StyleSheet, Platform } from 'react-native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import Ionicons from 'react-native-vector-icons/Ionicons'

// NOTE: apne folder structure ke hisaab se paths adjust kar lena
import Admin from '../main/admin/Admin'
import AdminCourses from '../main/admin/AdminCourses'
import AdminStudents from '../main/admin/AdminStudents'
import StudentSettings from '../main/student/StudentSettings' // admin ki profile bhi same Settings screen hai

const Tab = createBottomTabNavigator()

const COLORS = {
  primary: '#7C3AED',
  primaryLight: '#EDE9FE',
  inactive: '#9CA3AF',
  white: '#FFFFFF',
}

// Har tab ka icon (focused = filled, unfocused = outline)
const TAB_ICONS = {
  Home: { active: 'speedometer', inactive: 'speedometer-outline' },
  Courses: { active: 'book', inactive: 'book-outline' },
  Students: { active: 'people', inactive: 'people-outline' },
  Settings: { active: 'settings', inactive: 'settings-outline' },
}

const TabIcon = ({ routeName, focused }) => {
  const icons = TAB_ICONS[routeName]
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <Ionicons
        name={focused ? icons.active : icons.inactive}
        size={22}
        color={focused ? COLORS.primary : COLORS.inactive}
      />
    </View>
  )
}

const AdminBottomNav = () => {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.inactive,
        tabBarLabelStyle: styles.label,
        tabBarStyle: styles.tabBar,
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ focused }) => (
          <TabIcon routeName={route.name} focused={focused} />
        ),
      })}
    >
      {/* Route name 'Home' hai taake Header ka back button yahin wapas aaye */}
      <Tab.Screen name="Home" component={Admin} options={{ tabBarLabel: 'Admin' }} />
      <Tab.Screen name="Students" component={AdminStudents} />
      <Tab.Screen name="Courses" component={AdminCourses} />
      <Tab.Screen name="Settings" component={StudentSettings} />
    </Tab.Navigator>
  )
}

export default AdminBottomNav

const styles = StyleSheet.create({
  tabBar: {
    height: Platform.OS === 'ios' ? 88 : 70,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 26 : 10,
    backgroundColor: COLORS.white,
    borderTopWidth: 0,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    position: 'absolute',
    elevation: 20,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
  },
  iconWrap: {
    width: 46,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: COLORS.primaryLight,
  },
})