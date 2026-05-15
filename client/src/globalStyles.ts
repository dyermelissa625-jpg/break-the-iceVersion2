import { StyleSheet } from 'react-native';

export const COLORS = {
  bgDeep: '#020412',
  bgMid: '#081427',

  iceBlue: '#7FD6FF',
  cyan: '#8BE9FD',

  text: '#F2F7FF',
  textMuted: '#89A7C2',

  glass: 'rgba(120,180,255,0.12)',
  glassStrong: 'rgba(120,180,255,0.22)',

  border: 'rgba(140,210,255,0.22)',

  selected: 'rgba(90,180,255,0.35)',
};

export const globalStyles = StyleSheet.create({
  //
  // SCREEN LAYOUT
  //
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  pageTop: {
    paddingTop: 60,
    justifyContent: 'flex-start',
  },

  //
  // TYPOGRAPHY
  //
  title: {
    fontSize: 30,
    color: COLORS.text,
    fontFamily: 'SpaceMono-Bold',
    letterSpacing: 1.2,
    marginBottom: 10,
    textTransform: 'uppercase',
    padding: 20,
  },

    title2: {
    fontSize: 25,
    color: COLORS.text,
    fontFamily: 'SpaceMono-Bold',
    letterSpacing: 1.2,
    marginBottom: 10,
    textTransform: 'uppercase',
    padding: 20,
  },

  subtitle: {
    fontSize: 15,
    color: COLORS.textMuted,
    fontFamily: 'SpaceMono-Regular',
    marginBottom: 20,
  },

  bodyText: {
    color: COLORS.text,
    fontFamily: 'SpaceMono-Regular',
  },

  //
  // INPUTS
  //
  input: {
    width: '100%',

    backgroundColor: COLORS.glass,

    borderWidth: 1,
    borderColor: COLORS.border,

    color: COLORS.text,

    padding: 15,
    borderRadius: 18,

    marginBottom: 15,

    fontFamily: 'SpaceMono-Regular',

    overflow: 'hidden',
  },

  //
  // PRIMARY BUTTON
  //
  button: {
    width: '100%',
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 16,
    paddingBottom: 10,
    borderRadius: 22,
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 15, // ← add this
    shadowColor: '#7FD6FF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },

  buttonDisabled: {
    opacity: 0.4,
  },

  buttonText: {
    color: COLORS.text,
    fontSize: 16,
    fontFamily: 'SpaceMono-Regular',
    letterSpacing: 1,
  },

  //
  // GLASS PILLS
  //
  pill: {
    paddingVertical: 12,
    paddingHorizontal: 18,

    borderRadius: 999,

    backgroundColor: COLORS.glass,

    borderWidth: 1,
    borderColor: COLORS.border,

    margin: 6,

    overflow: 'hidden',
  },

  pillSelected: {
    backgroundColor: COLORS.selected,

    borderColor: '#8BE9FD',

    shadowColor: '#7FD6FF',
    shadowOpacity: 0.35,
    shadowRadius: 10,
  },

  pillText: {
    color: COLORS.textMuted,
    fontFamily: 'SpaceMono-Regular',
    fontSize: 14,
  },

  pillTextSelected: {
    color: COLORS.text,
  },

  //
  // LINKS
  //
  link: {
    color: COLORS.iceBlue,
    marginTop: 16,
    fontFamily: 'SpaceMono-Regular',
  },
});