import { View, Text, StyleSheet } from 'react-native'
import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import Index from './src/navigation/Index'

const App = () => {
  return (
    <NavigationContainer>
      <Index/>
    </NavigationContainer>
  )
}

export default App

const styles = StyleSheet.create({})