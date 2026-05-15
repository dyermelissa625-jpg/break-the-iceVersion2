import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  FlatList,
  TextInput,
} from 'react-native';

import { Audio } from 'expo-av';

import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../../../App';

import { getSocket } from '../../utils/socket';
import SpaceBackground from '../SpaceBackground';
import { COLORS, globalStyles } from '../../globalStyles';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';

const API_URL =
  'https://endearing-abundance-production-590a.up.railway.app';

type Props = {
  route: RouteProp<RootStackParamList, 'SongAssociation'>;
  navigation: StackNavigationProp<
    RootStackParamList,
    'SongAssociation'
  >;
};

type GameState =
  | 'voting'
  | 'waiting_vote'
  | 'playing'
  | 'submitted'
  | 'results'
  | 'finished';

type Submission = {
  songTitle: string;
  artistName: string;
  valid: boolean;
  score: number;
  previewUrl: string | null;
  albumArt: string | null;
};

type SpotifyTrack = {
  id: string;
  songTitle: string;
  artistName: string;
  albumArt: string | null;
  previewUrl: string | null;
};

export default function SongAssociationScreen({
  route,
  navigation,
}: Props) {
  const { opponent, roomId, token, userId, user } =
    route.params;

  const socket = getSocket();

  const myUserId = userId.toString();

  const [gameState, setGameState] =
    useState<GameState>('voting');

  const [mode, setMode] = useState<
    'simultaneous' | 'chain' | null
  >(null);

  const [currentWord, setCurrentWord] = useState('');

  const [songTitle, setSongTitle] = useState('');
  const [artistName, setArtistName] = useState('');

  const [timeLeft, setTimeLeft] = useState(20);

  const [scores, setScores] = useState<
    Record<string, number>
  >({});

  const [submissions, setSubmissions] = useState<
    Record<string, Submission>
  >({});

  const [round, setRound] = useState(1);

  const [myVote, setMyVote] = useState<
    'simultaneous' | 'chain' | null
  >(null);

  const [opponentVoted, setOpponentVoted] =
    useState(false);

  const [roomJoined, setRoomJoined] =
    useState(false);

  const [searchResults, setSearchResults] = useState<
    SpotifyTrack[]
  >([]);

  const [searchLoading, setSearchLoading] =
    useState(false);

  const [selectedTrack, setSelectedTrack] =
    useState<SpotifyTrack | null>(null);

  const [isMyTurn, setIsMyTurn] = useState(true);

  const timerRef = useRef<
    ReturnType<typeof setInterval> | null
  >(null);

  const debounceRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const soundRef = useRef<Audio.Sound | null>(null);

  //
  // AUDIO
  //
  const playPreview = async (
    previewUrl: string | null
  ) => {
    try {
      if (!previewUrl) return;

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync({
        uri: previewUrl,
      });

      soundRef.current = sound;

      await sound.playAsync();
    } catch (err) {
      console.log('Preview failed');
    }
  };

  //
  // TIMER
  //
  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  const startTimer = () => {
    stopTimer();

    setTimeLeft(20);

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          stopTimer();
          handleSubmit(true);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);
  };

  
  const searchSongs = async (query: string) => {
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setSearchLoading(true);

      const response = await fetch(
        `${API_URL}/api/games/search-song?q=${encodeURIComponent(
          query
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      setSearchResults(data);
    } catch (err) {
      console.error('Song search failed:', err);
    } finally {
      setSearchLoading(false);
    }
  };

  
  const handleSubmit = (timedOut = false) => {
    if (!socket) return;

    stopTimer();

    setGameState('submitted');

    socket.emit('game:submit', {
      roomId,
      songTitle: timedOut
        ? ''
        : songTitle,
      artistName: timedOut
        ? ''
        : artistName,
    });
  };

  //
  // SOCKET EVENTS

  useEffect(() => {
    if (!socket) return;

    socket.emit('game:join-room', roomId);

    const onRoomJoined = () => {
      setRoomJoined(true);
    };

    const onVoteReceived = () => {
      setOpponentVoted(true);
    };

    const onModeSelected = ({
      mode,
      currentWord,
      currentTurn,
    }: any) => {
      setMode(mode);

      setCurrentWord(currentWord);

      //
      // CHAIN MODE
      //
      if (mode === 'chain') {
        setIsMyTurn(
          currentTurn?.toString() === myUserId
        );
      } else {
        setIsMyTurn(true);
      }

      setGameState('playing');
    };

    const onResult = ({
      submissions,
      scores,
      nextWord,
      currentTurn,
    }: any) => {
      stopTimer();

      setSubmissions(submissions);

      setScores(scores);

      //
      // CHAIN MODE:
      // next word comes from previous song title
      //
      if (nextWord) {
        setCurrentWord(nextWord);
      }

      if (currentTurn) {
        setIsMyTurn(
          currentTurn.toString() === myUserId
        );
      }

      setGameState('results');
    };

    const onNextRound = ({
      word,
      round,
      scores,
      currentTurn,
    }: any) => {
      setCurrentWord(word);

      setRound(round);

      setScores(scores);

      setSongTitle('');
      setArtistName('');

      setSelectedTrack(null);

      setSearchResults([]);

      if (currentTurn) {
        setIsMyTurn(
          currentTurn.toString() === myUserId
        );
      }

      setGameState('playing');
    };

    const onGameEnd = ({ scores }: any) => {
      stopTimer();

      setScores(scores);

      setGameState('finished');
    };

    socket.on(
      'game:room-joined',
      onRoomJoined
    );

    socket.on(
      'game:vote-received',
      onVoteReceived
    );

    socket.on(
      'game:mode-selected',
      onModeSelected
    );

    socket.on('game:result', onResult);

    socket.on(
      'game:next-round',
      onNextRound
    );

    socket.on('game:end', onGameEnd);

    return () => {
      socket.off(
        'game:room-joined',
        onRoomJoined
      );

      socket.off(
        'game:vote-received',
        onVoteReceived
      );

      socket.off(
        'game:mode-selected',
        onModeSelected
      );

      socket.off(
        'game:result',
        onResult
      );

      socket.off(
        'game:next-round',
        onNextRound
      );

      socket.off('game:end', onGameEnd);

      stopTimer();

      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  //
  // START TIMER
  //
  useEffect(() => {
    if (
      gameState === 'playing' &&
      (mode !== 'chain' || isMyTurn)
    ) {
      startTimer();
    }
  }, [gameState, isMyTurn]);

  //
  // VOTE
  //
  const handleVote = (
    vote: 'simultaneous' | 'chain'
  ) => {
    if (!socket) return;

    setMyVote(vote);

    setGameState('waiting_vote');

    socket.emit('game:vote-mode', {
      roomId,
      vote,
    });
  };

  //
  // LEAVE
  //
  const handleLeave = () => {
    navigation.replace('Home', { user });
  };

  //
  // UI
  //
  const renderVoting = () => (
    <View style={styles.section}>
      <Text style={globalStyles.title2}>
        Choose Mode
      </Text>

      <Text style={globalStyles.subtitle}>
        Playing with @{opponent.username}
      </Text>

      <TouchableOpacity
        style={[
          styles.modeButton,
          myVote === 'simultaneous' &&
            styles.modeButtonSelected,
        ]}
        onPress={() =>
          handleVote('simultaneous')
        }
        disabled={!!myVote || !roomJoined}
      >
        <Text style={styles.modeButtonTitle}>
          Simultaneous
        </Text>

        <Text style={styles.modeButtonDesc}>
          Both players answer together
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.modeButton,
          myVote === 'chain' &&
            styles.modeButtonSelected,
        ]}
        onPress={() => handleVote('chain')}
        disabled={!!myVote || !roomJoined}
      >
        <Text style={styles.modeButtonTitle}>
          Chain
        </Text>

        <Text style={styles.modeButtonDesc}>
          Last word becomes next prompt
        </Text>
      </TouchableOpacity>

      {opponentVoted && (
        <Text style={styles.voteText}>
          @{opponent.username} voted
        </Text>
      )}
    </View>
  );

  const renderWaitingVote = () => (
    <View style={styles.section}>
      <Text style={globalStyles.title2}>
        Waiting...
      </Text>

      <ActivityIndicator
        size="large"
        color={COLORS.iceBlue}
      />
    </View>
  );

  const renderPlaying = () => (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.roundText}>
          ROUND {round}
        </Text>

        <View
          style={[
            styles.timer,
            timeLeft <= 5 &&
              styles.timerUrgent,
          ]}
        >
          <Text style={styles.timerText}>
            {timeLeft}s
          </Text>
        </View>
      </View>

      {mode === 'chain' && !isMyTurn ? (
        <View style={styles.waitingTurn}>
          <Text style={globalStyles.title2}>
            Waiting for opponent...
          </Text>

          <ActivityIndicator
            size="large"
            color={COLORS.iceBlue}
          />
        </View>
      ) : (
        <>
          <Text style={styles.wordLabel}>
            YOUR WORD
          </Text>

          <Text style={styles.word}>
            {currentWord}
          </Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search songs..."
            placeholderTextColor={
              COLORS.textMuted
            }
            value={songTitle}
            onChangeText={(text) => {
              setSongTitle(text);

              if (debounceRef.current) {
                clearTimeout(
                  debounceRef.current
                );
              }

              debounceRef.current =
                setTimeout(() => {
                  searchSongs(text);
                }, 300);
            }}
          />

          {searchLoading && (
            <ActivityIndicator
              color={COLORS.iceBlue}
              style={{ marginTop: 10 }}
            />
          )}

          {searchResults.length > 0 && (
            <View
              style={
                styles.searchResultsContainer
              }
            >
              <FlatList
                data={searchResults}
                keyExtractor={(item) =>
                  item.id
                }
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={
                      styles.searchResultCard
                    }
                    onPress={() => {
                      setSelectedTrack(item);

                      setSongTitle(
                        item.songTitle
                      );

                      setArtistName(
                        item.artistName
                      );

                      setSearchResults(
                        []
                      );
                    }}
                  >
                    {item.albumArt && (
                      <Image
                        source={{
                          uri: item.albumArt,
                        }}
                        style={
                          styles.searchAlbumArt
                        }
                      />
                    )}

                    <View style={{ flex: 1 }}>
                      <Text
                        style={
                          styles.searchSongTitle
                        }
                        numberOfLines={1}
                      >
                        {item.songTitle}
                      </Text>

                      <Text
                        style={
                          styles.searchArtist
                        }
                        numberOfLines={1}
                      >
                        {item.artistName}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {selectedTrack && (
            <View style={styles.selectedCard}>
              {selectedTrack.albumArt && (
                <Image
                  source={{
                    uri: selectedTrack.albumArt,
                  }}
                  style={styles.selectedArt}
                />
              )}

              <Text style={styles.selectedTitle}>
                {selectedTrack.songTitle}
              </Text>

              <Text style={styles.selectedArtist}>
                {selectedTrack.artistName}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              globalStyles.button,
              !selectedTrack &&
                globalStyles.buttonDisabled,
            ]}
            disabled={!selectedTrack}
            onPress={() => handleSubmit()}
          >
            <Text
              style={
                globalStyles.buttonText
              }
            >
              Submit
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  const renderSubmitted = () => (
    <View style={styles.section}>
      <Text style={globalStyles.title2}>
        Submitted
      </Text>

      <Text style={globalStyles.subtitle}>
        Waiting for opponent...
      </Text>

      <ActivityIndicator
        size="large"
        color={COLORS.iceBlue}
      />
    </View>
  );

  const renderResults = () => {
    const playerIds =
      Object.keys(submissions);

    return (
      <View style={styles.section}>
        <Text style={globalStyles.title2}>
          Round {round}
        </Text>

        <Text style={styles.wordResult}>
          Word: {currentWord}
        </Text>

        <View style={styles.resultsColumn}>
          {playerIds.map((playerId) => {
            const sub =
              submissions[playerId];

            const isMe =
              playerId === myUserId;

            return (
              <View
                key={playerId}
                style={styles.resultCard}
              >
                <Text
                  style={
                    styles.resultPlayer
                  }
                >
                  {isMe
                    ? 'You'
                    : `@${opponent.username}`}
                </Text>

                {sub.albumArt && (
                  <Image
                    source={{
                      uri: sub.albumArt,
                    }}
                    style={
                      styles.albumArt
                    }
                  />
                )}

                <Text
                  style={
                    styles.resultSong
                  }
                >
                  {sub.songTitle}
                </Text>

                <Text
                  style={
                    styles.resultArtist
                  }
                >
                  {sub.artistName}
                </Text>

                <Text
                  style={[
                    styles.resultValid,
                    sub.valid
                      ? styles.validTrue
                      : styles.validFalse,
                  ]}
                >
                  {sub.valid
                    ? `+${sub.score} pts`
                    : '0 pts'}
                </Text>

                {sub.previewUrl && (
                  <TouchableOpacity
                    style={
                      styles.previewButton
                    }
                    onPress={() =>
                      playPreview(
                        sub.previewUrl
                      )
                    }
                  >
                    <Text
                      style={
                        styles.previewText
                      }
                    >
                      ▶ Preview
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>

        <View style={styles.scoresRow}>
          {Object.entries(scores).map(
            ([playerId, score]) => (
              <Text
                key={playerId}
                style={styles.scoreText}
              >
                {playerId === myUserId
                  ? 'You'
                  : `@${opponent.username}`}
                : {score}
              </Text>
            )
          )}
        </View>
      </View>
    );
  };

  const renderFinished = () => (
    <View style={styles.section}>
      <Text style={globalStyles.title2}>
        Game Over
      </Text>

      <View style={styles.scoresRow}>
        {Object.entries(scores).map(
          ([playerId, score]) => (
            <Text
              key={playerId}
              style={styles.finalScore}
            >
              {playerId === myUserId
                ? 'You'
                : `@${opponent.username}`}
              : {score}
            </Text>
          )
        )}
      </View>

      <TouchableOpacity
        style={globalStyles.button}
        onPress={handleLeave}
      >
        <Text
          style={globalStyles.buttonText}
        >
          Back Home
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <SpaceBackground />

      <Text style={globalStyles.title2}>
        Song Association
      </Text>

      {gameState === 'voting' &&
        renderVoting()}

      {gameState === 'waiting_vote' &&
        renderWaitingVote()}

      {gameState === 'playing' &&
        renderPlaying()}

      {gameState === 'submitted' &&
        renderSubmitted()}

      {gameState === 'results' &&
        renderResults()}

      {gameState === 'finished' &&
        renderFinished()}

      {gameState !== 'finished' && (
        <TouchableOpacity
          style={styles.leaveButton}
          onPress={handleLeave}
        >
          <Text style={styles.leaveText}>
            Leave Game
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDeep,
    paddingTop: 60,
    paddingHorizontal: 20,
  },

  section: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },

  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  roundText: {
    color: COLORS.textMuted,
    fontFamily: 'SpaceMono-Regular',
  },

  timer: {
    backgroundColor: COLORS.glass,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  timerUrgent: {
    backgroundColor:
      'rgba(255,80,80,0.25)',
  },

  timerText: {
    color: COLORS.text,
    fontFamily: 'SpaceMono-Bold',
  },

  wordLabel: {
    color: COLORS.textMuted,
    marginBottom: 8,
    marginTop: 20,
    letterSpacing: 2,
  },

  word: {
    fontSize: 42,
    color: COLORS.text,
    fontFamily: 'SpaceMono-Bold',
    marginBottom: 24,
    textTransform: 'uppercase',
  },

  searchInput: {
    width: '100%',
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 16,
    color: COLORS.text,
    marginBottom: 12,
  },

  searchResultsContainer: {
    width: '100%',
    maxHeight: 260,
    backgroundColor: COLORS.glass,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 20,
  },

  searchResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor:
      'rgba(255,255,255,0.05)',
  },

  searchAlbumArt: {
    width: 54,
    height: 54,
    borderRadius: 12,
    marginRight: 12,
  },

  searchSongTitle: {
    color: COLORS.text,
    fontFamily: 'SpaceMono-Bold',
    marginBottom: 4,
  },

  searchArtist: {
    color: COLORS.textMuted,
    fontSize: 12,
  },

  selectedCard: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginBottom: 20,
  },

  selectedArt: {
    width: 120,
    height: 120,
    borderRadius: 20,
    marginBottom: 14,
  },

  selectedTitle: {
    color: COLORS.text,
    fontFamily: 'SpaceMono-Bold',
    fontSize: 18,
    textAlign: 'center',
  },

  selectedArtist: {
    color: COLORS.textMuted,
    marginTop: 6,
  },

  modeButton: {
    width: '100%',
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    padding: 20,
    marginBottom: 16,
  },

  modeButtonSelected: {
    backgroundColor: COLORS.selected,
  },

  modeButtonTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontFamily: 'SpaceMono-Bold',
    marginBottom: 8,
  },

  modeButtonDesc: {
    color: COLORS.textMuted,
    lineHeight: 20,
  },

  voteText: {
    color: COLORS.iceBlue,
    marginTop: 16,
  },

  resultsColumn: {
    width: '100%',
  },

  resultCard: {
    backgroundColor: COLORS.glass,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginBottom: 18,
    alignItems: 'center',
  },

  resultPlayer: {
    color: COLORS.iceBlue,
    marginBottom: 10,
    fontFamily: 'SpaceMono-Bold',
  },

  albumArt: {
    width: 130,
    height: 130,
    borderRadius: 22,
    marginBottom: 12,
  },

  resultSong: {
    color: COLORS.text,
    fontFamily: 'SpaceMono-Bold',
    textAlign: 'center',
    fontSize: 16,
  },

  resultArtist: {
    color: COLORS.textMuted,
    marginTop: 6,
    marginBottom: 12,
  },

  resultValid: {
    fontFamily: 'SpaceMono-Bold',
    marginBottom: 12,
  },

  validTrue: {
    color: '#8BFFB0',
  },

  validFalse: {
    color: '#FF8B8B',
  },

  previewButton: {
    backgroundColor: COLORS.selected,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },

  previewText: {
    color: COLORS.text,
    fontFamily: 'SpaceMono-Bold',
  },

  wordResult: {
    color: COLORS.textMuted,
    marginBottom: 20,
  },

  scoresRow: {
    marginTop: 10,
    alignItems: 'center',
  },

  scoreText: {
    color: COLORS.text,
    marginBottom: 8,
    fontFamily: 'SpaceMono-Bold',
  },

  finalScore: {
    color: COLORS.text,
    fontSize: 22,
    marginBottom: 12,
    fontFamily: 'SpaceMono-Bold',
  },

  leaveButton: {
    alignItems: 'center',
    paddingVertical: 16,
  },

  leaveText: {
    color: COLORS.textMuted,
  },

  waitingTurn: {
    marginTop: 100,
    alignItems: 'center',
  },
});