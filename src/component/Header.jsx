import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';

const COLORS = {
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  primaryLight: '#EDE9FE',
  text: '#1F1B2E',
  muted: '#6B7280',
  white: '#FFFFFF',
  badge: '#EF4444',
};

/**
 * Reusable Header
 *
 * Props:
 *  title                - screen ka title
 *  subtitle             - title ke neeche chhota text (optional)
 *  showBack             - back button dikhana hai? (default false)
 *  onBackPress          - custom back action (default: navigation.goBack)
 *  showProfile          - profile avatar dikhana hai? (default true)
 *  onProfilePress       - custom action (default: 'Settings' tab par jao)
 *  showNotifications    - bell icon dikhana hai? (default true)
 *  onNotificationPress  - custom action
 *  notificationCount    - bell par badge ka number
 *  profileImage / userName - na do to AsyncStorage ke 'userProfile' se le leta hai
 */
const Header = ({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  showProfile = true,
  onProfilePress,
  showNotifications = true,
  onNotificationPress,
  notificationCount = 0,
  profileImage,
  userName,
}) => {
  const navigation = useNavigation();
  const [saved, setSaved] = useState({ image: null, name: '' });

  // Jab bhi screen focus ho, profile ka latest data utha lo
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          const raw = await AsyncStorage.getItem('userProfile');
          if (raw && active) {
            const p = JSON.parse(raw);
            setSaved({ image: p.image || null, name: p.name || '' });
          }
        } catch (e) {}
      })();
      return () => {
        active = false;
      };
    }, []),
  );

  const image = profileImage || saved.image;
  const name = userName || saved.name;

  const handleBack = () => {
    if (onBackPress) return onBackPress();
    if (navigation.canGoBack()) navigation.goBack();
  };

  const handleProfile = () => {
    if (onProfilePress) return onProfilePress();
    navigation.navigate('Settings');
  };

  const handleNotifications = () => {
    if (onNotificationPress) return onNotificationPress();
    Alert.alert('Notifications', 'There is no notification for now... 🔔');
  };

  return (
    <View style={styles.container}>
      {/* Left */}
      <View style={styles.left}>
        {showBack ? (
          <TouchableOpacity
            style={styles.iconBtn}
            activeOpacity={0.8}
            onPress={handleBack}>
            <Ionicons name="arrow-back" size={22} color={COLORS.primaryDark} />
          </TouchableOpacity>
        ) : null}

        <View style={[styles.titleWrap, showBack && styles.titleWrapBack]}>
          {title ? (
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Right */}
      <View style={styles.right}>
        {showNotifications ? (
          <TouchableOpacity
            style={styles.iconBtn}
            activeOpacity={0.8}
            onPress={handleNotifications}>
            <Ionicons
              name="notifications-outline"
              size={22}
              color={COLORS.primaryDark}
            />
            {notificationCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {notificationCount > 99 ? '99+' : notificationCount}
                </Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ) : null}

        {/* {showProfile ? (
          <TouchableOpacity
            style={styles.avatarBtn}
            activeOpacity={0.8}
            onPress={handleProfile}>
            {image ? (
              <Image source={{ uri: image }} style={styles.avatarImg} />
            ) : name ? (
              <Text style={styles.avatarText}>
                {name.charAt(0).toUpperCase()}
              </Text>
            ) : (
              <Ionicons name="person" size={20} color={COLORS.primary} />
            )}
          </TouchableOpacity>
        ) : null} */}
      </View>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F5F3FF',
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleWrap: {
    flex: 1,
  },
  titleWrapBack: {
    marginLeft: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: COLORS.badge,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F5F3FF',
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
  },
  avatarBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginLeft: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: '800',
  },
});