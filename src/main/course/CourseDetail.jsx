import React, { useState, useCallback, useEffect } from 'react';
import YoutubePlayer from 'react-native-youtube-iframe';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { courseInfo, enrollment } from '../../utils/Api.Service';
import  AsyncStorage from '@react-native-async-storage/async-storage';

const COLORS = {
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  primaryLight: '#EDE9FE',
  bg: '#F5F3FF',
  text: '#1F1B2E',
  muted: '#6B7280',
  star: '#FBBF24',
  white: '#FFFFFF',
};

const Stat = ({ icon, value, label }) => (
  <View style={styles.statBox}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const CourseDetail = ({ route, navigation }) => {
  // 1. ✅ Pichli screen se 'course_id' nikalen (fallback ke liye 'id' bhi rakha hai)
  const { course_id, id } = route?.params || {};
  const activeCourseId = course_id || id;

  // 2. Course ka data aur loading state banayein
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  const [playing, setPlaying] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);

  // 3. Screen open hote hi backend se course detail mangwayein
  useEffect(() => {
    const fetchCourseDetail = async () => {
      if (!activeCourseId) {
        setLoading(false);
        return;
      }
      try {
        const res = await courseInfo(activeCourseId);

        // Backend se rows array [ {...} ] aati hai, is liye [0] nikalna zaroori hai
        const fetchedCourse = Array.isArray(res.data) ? res.data[0] : res.data;
        setData(fetchedCourse || {});
      } catch (err) {
        console.log('Course Detail Error:', err);
        Alert.alert('Error', 'Course details isnot loading...');
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetail();
  }, [activeCourseId]);
// 

  const rating = Number(data.rating || 0);
  const videoId =
    data.videoId || (data.thumbnail || '').match(/\/vi\/([^/]+)\//)?.[1];

  const onStateChange = useCallback(state => {
    if (state === 'ended') {
      setPlaying(false);
    }
  }, []);

  const handlePlay = () => {
    setShowPlayer(true);
    setPlaying(true);
  };

  // ✅ Enroll handler jahan course_id available hogi
 // ✅ Enroll handler jahan course_id available hogi
  const handleEnroll = async () => {
    const currentCourseId = data.course_id || activeCourseId;

    try {
      // AsyncStorage se user_id aur userRole dono nikalen
      const userId = await AsyncStorage.getItem('user_id');
      const userRole = await AsyncStorage.getItem('userRole');

      if (!userId) {
        Alert.alert('Login Required', 'Login First!');
        return;
      }
      if (userRole === 'admin') {
        Alert.alert('Not Allowed', 'Admin course mein enroll nahi ho sakta.');
        return;
      }

      const detail = {
        stu_id: Number(userId),
        course_id: Number(currentCourseId),
      };

      console.log('Sending Enrollment:', detail);
      const res = await enrollment(detail);

      Alert.alert('Success 🎉', res?.message || 'You are enrolled in this course!');
    } catch (error) {
      console.log('Enroll Error:', error);
      const errMsg = error?.response?.data?.message || 'Enrollment is failed.';
      
      if (errMsg.includes('Duplicate entry')) {
        Alert.alert('Already Enrolled', 'You are already enrolled in this course!');
      } else {
        Alert.alert('Error', errMsg);
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 10, color: COLORS.muted }}>Loading course details...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        {/* Hero */}
        <View>
          {showPlayer && videoId ? (
            <View style={styles.playerWrap}>
              <YoutubePlayer
                height={260}
                play={playing}
                videoId={videoId}
                onChangeState={onStateChange}
              />
            </View>
          ) : (
            <>
              <Image
                source={{ uri: data.thumbnail || 'https://via.placeholder.com/400x260' }}
                style={styles.hero}
              />
              <View style={styles.heroOverlay} />

              {videoId ? (
                <TouchableOpacity
                  style={styles.playBtn}
                  activeOpacity={0.85}
                  onPress={handlePlay}>
                  <Text style={styles.playIcon}>▶</Text>
                </TouchableOpacity>
              ) : null}

              {data.level ? (
                <View style={styles.levelBadge}>
                  <Text style={styles.levelText}>{data.level}</Text>
                </View>
              ) : null}
            </>
          )}

          <TouchableOpacity
            style={styles.backBtn}
            activeOpacity={0.8}
            onPress={() => navigation?.goBack?.()}>
            <Ionicons name="arrow-back" size={20} style={styles.backIcon} />
          </TouchableOpacity>
        </View>

        {/* Content sheet */}
        <View style={styles.sheet}>
          <Text style={styles.title}>{data.title || 'Course Title'}</Text>

          <View style={styles.instructorRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {data.instructor ? data.instructor.charAt(0).toUpperCase() : 'C'}
              </Text>
            </View>
            <View>
              <Text style={styles.instructorLabel}>Instructor</Text>
              <Text style={styles.instructor}>{data.instructor || 'Instructor'}</Text>
            </View>
          </View>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Text style={styles.ratingValue}>{rating.toFixed(1)}</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(i => (
                <Text
                  key={i}
                  style={[
                    styles.star,
                    { color: i <= Math.round(rating) ? COLORS.star : '#D1D5DB' },
                  ]}>
                  ★
                </Text>
              ))}
            </View>
            {data.reviews ? (
              <Text style={styles.reviews}>({data.reviews} reviews)</Text>
            ) : null}
          </View>

          {/* Stats */}
          {data.duration || data.lessons ? (
            <View style={styles.statsRow}>
              {data.duration ? (
                <Stat icon="⏱" value={data.duration} label="Duration" />
              ) : null}
              {data.lessons ? (
                <Stat icon="🎬" value={data.lessons} label="Lessons" />
              ) : null}
            </View>
          ) : null}

          {/* About */}
          {data.description ? (
            <>
              <Text style={styles.sectionTitle}>About this course</Text>
              <Text style={styles.paragraph}>{data.description}</Text>
            </>
          ) : null}
        </View>
      </ScrollView>

      {/* Sticky bottom bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.priceLabel}>Total Price</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{data.price || 'Free'}</Text>
            {data.oldPrice ? (
              <Text style={styles.oldPrice}>{data.oldPrice}</Text>
            ) : null}
          </View>
        </View>

        <TouchableOpacity
          style={styles.enrollBtn}
          activeOpacity={0.85}
          onPress={handleEnroll}>
          <Text style={styles.enrollText}>Enroll Now</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CourseDetail;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    paddingBottom: 110,
  },
  hero: {
    width: '100%',
    height: 260,
    backgroundColor: COLORS.primaryLight,
  },
  playerWrap: {
    width: '100%',
    height: 260,
    backgroundColor: '#000',
    justifyContent: 'center',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(91,33,182,0.25)',
  },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  backIcon: {
    fontSize: 20,
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  playBtn: {
    position: 'absolute',
    alignSelf: 'center',
    top: 100,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  playIcon: {
    color: COLORS.primary,
    fontSize: 24,
    marginLeft: 4,
  },
  levelBadge: {
    position: 'absolute',
    top: 22,
    right: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  levelText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  sheet: {
    marginTop: -28,
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 31,
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },
  instructorLabel: {
    fontSize: 12,
    color: COLORS.muted,
  },
  instructor: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  ratingValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    marginRight: 8,
  },
  starsRow: {
    flexDirection: 'row',
    marginRight: 8,
  },
  star: {
    fontSize: 18,
    marginRight: 1,
  },
  reviews: {
    fontSize: 13,
    color: COLORS.muted,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 22,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 14,
    marginHorizontal: 4,
    alignItems: 'center',
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 28,
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 14.5,
    color: COLORS.muted,
    lineHeight: 23,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  priceLabel: {
    fontSize: 12,
    color: COLORS.muted,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.primary,
  },
  oldPrice: {
    fontSize: 13,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
    marginLeft: 8,
    marginBottom: 3,
  },
  enrollBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: 16,
    elevation: 5,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  enrollText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});