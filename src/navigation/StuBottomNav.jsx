import React from 'react'
import { View, Text, StyleSheet, Platform } from 'react-native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import Ionicons from 'react-native-vector-icons/Ionicons'

import Student from '../main/student/Student'
import StudentEnrolledUI from '../main/student/StudentEnrolled'
import StudentSettingsUI from '../main/student/StudentSettings'

const Tab = createBottomTabNavigator()

const COLORS = {
  primary: '#7C3AED',
  primaryLight: '#EDE9FE',
  inactive: '#9CA3AF',
  white: '#FFFFFF',
}

// Har tab ka icon (focused = filled, unfocused = outline)
const TAB_ICONS = {
  Home: { active: 'home', inactive: 'home-outline' },
  Dashboard: { active: 'school', inactive: 'school-outline' },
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

const StuBottomNav = () => {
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
      <Tab.Screen name="Home" component={Student} />
      <Tab.Screen name="Dashboard" component={StudentEnrolledUI} />
      <Tab.Screen name="Settings" component={StudentSettingsUI} />
    </Tab.Navigator>
  )
}

export default StuBottomNav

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