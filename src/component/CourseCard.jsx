import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

const COLORS = {
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  primaryLight: '#EDE9FE',
  text: '#1F1B2E',
  muted: '#6B7280',
  star: '#FBBF24',
  white: '#FFFFFF',
};

const Stars = ({ rating }) => {
  const rounded = Math.round(rating);
  return (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map(i => (
        <Text
          key={i}
          style={[styles.star, { color: i <= rounded ? COLORS.star : '#D1D5DB' }]}>
          ★
        </Text>
      ))}
    </View>
  );
};

const CourseCard = ({
  title,
  description,
  instructor,
  thumbnail,
  price,
  oldPrice,
  rating = 0,
  reviews,
  duration,
  lessons,
  level,
  onEnroll,
}) => {
  return (
    <View style={styles.card}>
      {/* Thumbnail */}
      <View>
        <Image source={{ uri: thumbnail }} style={styles.thumbnail} />
        <View style={styles.overlay} />

        <View style={styles.playBtn}>
          <Text style={styles.playIcon}>▶</Text>
        </View>

        {level ? (
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{level}</Text>
          </View>
        ) : null}

        {duration ? (
          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>{duration}</Text>
          </View>
        ) : null}
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>

        <View style={styles.instructorRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {instructor ? instructor.charAt(0).toUpperCase() : 'C'}
            </Text>
          </View>
          <Text style={styles.instructor}>{instructor}</Text>
          {lessons ? (
            <Text style={styles.lessons}>  •  {lessons} lessons</Text>
          ) : null}
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>

        {/* Rating */}
        <View style={styles.ratingRow}>
          <Text style={styles.ratingValue}>{Number(rating).toFixed(1)}</Text>
          <Stars rating={rating} />
          {reviews ? <Text style={styles.reviews}>({reviews})</Text> : null}
        </View>

        <View style={styles.divider} />

        {/* Footer */}
        <View style={styles.footer}>
          <View>
            <Text style={styles.priceLabel}>Price</Text>
            <View style={styles.priceRow}>
              <Text style={styles.price}>{price}</Text>
              {oldPrice ? <Text style={styles.oldPrice}>{oldPrice}</Text> : null}
            </View>
          </View>

          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.85}
            onPress={onEnroll}>
            <Text style={styles.buttonText}>Enroll Now</Text>
            {/*  */}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default CourseCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    marginBottom: 22,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
  },
  thumbnail: {
    width: '100%',
    height: 190,
    backgroundColor: COLORS.primaryLight,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(91,33,182,0.18)',
  },
  playBtn: {
    position: 'absolute',
    alignSelf: 'center',
    top: 68,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  playIcon: {
    color: COLORS.primary,
    fontSize: 20,
    marginLeft: 3,
  },
  levelBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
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
  durationBadge: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(0,0,0,0.72)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  durationText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  body: {
    padding: 18,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 25,
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  instructor: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  lessons: {
    fontSize: 13,
    color: COLORS.muted,
  },
  description: {
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 21,
    marginTop: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  ratingValue: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginRight: 6,
  },
  starsRow: {
    flexDirection: 'row',
    marginRight: 6,
  },
  star: {
    fontSize: 16,
    marginRight: 1,
  },
  reviews: {
    fontSize: 13,
    color: COLORS.muted,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1EEF9',
    marginVertical: 16,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceLabel: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 2,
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
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 14,
    elevation: 5,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  buttonArrow: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 6,
  },
});