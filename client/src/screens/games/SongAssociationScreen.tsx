import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Image, ActivityIndicator
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { getSocket } from '../../utils/socket';

type Props = {
  route: RouteProp<RootStackParamList, 'SongAssociation'>;
  navigation: StackNavigationProp<RootStackParamList, 'SongAssociation'>;
};

type GameState = 'voting' | 'waiting_vote' | 'playing' | 'submitted' | 'results' | 'next_round' | 'finished';

type Submission = {
  songTitle: string;
  artistName: string;
  valid: boolean;
  score: number;
  previewUrl: string | null;
  albumArt: string | null;
};

export default function SongAssociationScreen({ route, navigation }: Props) {
  const { opponent, roomId } = route.params;
  const socket = getSocket();
  const myUserId = socket?.id;

  const [gameState, setGameState] = useState<GameState>('voting');
  const [mode, setMode] = useState<'simultaneous' | 'chain' | null>(null);
  const [currentWord, setCurrentWord] = useState('');
  const [songTitle, setSongTitle] = useState('');
  const [artistName, setArtistName] = useState('');
  const [timeLeft, setTimeLeft] = useState(15);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [submissions, setSubmissions] = useState<Record<string, Submission>>({});
  const [round, setRound] = useState(1);
  const [myVote, setMyVote] = useState<'simultaneous' | 'chain' | null>(null);
  const [opponentVoted, setOpponentVoted] = useState(false);
  const [roomJoined, setRoomJoined] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const songTitleRef = useRef('');
  const artistNameRef = useRef('');

  const updateSongTitle = (val: string) => {
    setSongTitle(val);
    songTitleRef.current = val;
  };

  const updateArtistName = (val: string) => {
    setArtistName(val);
    artistNameRef.current = val;
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleSubmit = (timedOut = false) => {
    if (!socket) return;
    console.log('Submitting:', songTitleRef.current, artistNameRef.current);
    stopTimer();
    setGameState('submitted');
    socket.emit('game:submit', {
      roomId,
      songTitle: timedOut ? '' : songTitleRef.current,
      artistName: timedOut ? '' : artistNameRef.current,
    });
  };

  const startTimer = () => {
    setTimeLeft(15);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    if (!socket) return;

    socket.emit('game:join-room', roomId);

    const onRoomJoined = () => {
      console.log('Room joined confirmed');
      setRoomJoined(true);
    };

    const onVoteReceived = () => setOpponentVoted(true);

    const onModeSelected = ({ mode, currentWord }: { mode: 'simultaneous' | 'chain'; currentWord: string }) => {
      console.log('MODE SELECTED:', mode, currentWord);
      setMode(mode);
      setCurrentWord(currentWord);
      setGameState('playing');
    };

    const onResult = ({ submissions, scores }: any) => {
      stopTimer();
      setSubmissions(submissions);
      setScores(scores);
      setGameState('results');
    };

    const onNextRound = ({ word, round, scores }: any) => {
      setCurrentWord(word);
      setRound(round);
      setScores(scores);
      setSongTitle('');
      setArtistName('');
      songTitleRef.current = '';
      artistNameRef.current = '';
      setSubmissions({});
      setGameState('playing');
    };

    const onGameEnd = ({ scores }: any) => {
      stopTimer();
      setScores(scores);
      setGameState('finished');
    };

    socket.on('game:room-joined', onRoomJoined);
    socket.on('game:vote-received', onVoteReceived);
    socket.on('game:mode-selected', onModeSelected);
    socket.on('game:player-submitted', () => {});
    socket.on('game:result', onResult);
    socket.on('game:next-round', onNextRound);
    socket.on('game:end', onGameEnd);

    return () => {
      socket.off('game:room-joined', onRoomJoined);
      socket.off('game:vote-received', onVoteReceived);
      socket.off('game:mode-selected', onModeSelected);
      socket.off('game:result', onResult);
      socket.off('game:next-round', onNextRound);
      socket.off('game:end', onGameEnd);
      stopTimer();
    };
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      startTimer();
    }
  }, [gameState]);

  const handleVote = (vote: 'simultaneous' | 'chain') => {
    if (!socket) return;
    setMyVote(vote);
    setGameState('waiting_vote');
    socket.emit('game:vote-mode', { roomId, vote });
  };

  const handleLeave = () => {
    navigation.replace('Home', { user: route.params });
  };

  const renderVoting = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Choose Game Mode</Text>
      <Text style={styles.sectionSubtitle}>Playing with @{opponent.username}</Text>
      <TouchableOpacity
        style={[styles.modeButton, myVote === 'simultaneous' && styles.modeButtonSelected]}
        onPress={() => handleVote('simultaneous')}
        disabled={!!myVote || !roomJoined}
      >
        <Text style={styles.modeButtonTitle}>Simultaneous</Text>
        <Text style={styles.modeButtonDesc}>Both players see the same word and submit at the same time</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.modeButton, myVote === 'chain' && styles.modeButtonSelected]}
        onPress={() => handleVote('chain')}
        disabled={!!myVote || !roomJoined}
      >
        <Text style={styles.modeButtonTitle}>Chain</Text>
        <Text style={styles.modeButtonDesc}>Take turns — the last word of your song becomes the next prompt</Text>
      </TouchableOpacity>
      {opponentVoted && (
        <Text style={styles.opponentVoted}>@{opponent.username} has voted</Text>
      )}
    </View>
  );

  const renderWaitingVote = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Waiting for @{opponent.username}</Text>
      <Text style={styles.sectionSubtitle}>You voted: {myVote}</Text>
      <ActivityIndicator size="large" color="#4a90d9" style={{ marginTop: 20 }} />
    </View>
  );

  const renderPlaying = () => (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.roundText}>Round {round}</Text>
        <View style={[styles.timer, timeLeft <= 5 && styles.timerUrgent]}>
          <Text style={styles.timerText}>{timeLeft}s</Text>
        </View>
      </View>
      <Text style={styles.wordLabel}>Your word is:</Text>
      <Text style={styles.word}>{currentWord}</Text>
      <TextInput
        style={styles.input}
        placeholder="Song title..."
        placeholderTextColor="#888"
        value={songTitle}
        onChangeText={updateSongTitle}
      />
      <TextInput
        style={styles.input}
        placeholder="Artist name..."
        placeholderTextColor="#888"
        value={artistName}
        onChangeText={updateArtistName}
      />
      <TouchableOpacity
        style={[styles.button, (!songTitle || !artistName) && styles.buttonDisabled]}
        onPress={() => handleSubmit()}
        disabled={!songTitle || !artistName}
      >
        <Text style={styles.buttonText}>Submit</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSubmitted = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Submitted</Text>
      <Text style={styles.sectionSubtitle}>Waiting for @{opponent.username}...</Text>
      <ActivityIndicator size="large" color="#4a90d9" style={{ marginTop: 20 }} />
    </View>
  );

  const renderResults = () => {
    const playerIds = Object.keys(submissions);
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Round {round} Results</Text>
        <Text style={styles.wordResult}>Word: {currentWord}</Text>
        <View style={styles.resultsRow}>
          {playerIds.map((playerId) => {
            const sub = submissions[playerId];
            const isMe = playerId === myUserId;
            return (
              <View key={playerId} style={styles.resultCard}>
                <Text style={styles.resultPlayer}>{isMe ? 'You' : `@${opponent.username}`}</Text>
                {sub.albumArt && (
                  <Image source={{ uri: sub.albumArt }} style={styles.albumArt} />
                )}
                <Text style={styles.resultSong}>{sub.songTitle}</Text>
                <Text style={styles.resultArtist}>{sub.artistName}</Text>
                <Text style={[styles.resultValid, sub.valid ? styles.validTrue : styles.validFalse]}>
                  {sub.valid ? `+${sub.score} pts` : '0 pts'}
                </Text>
              </View>
            );
          })}
        </View>
        <View style={styles.scoresRow}>
          {Object.entries(scores).map(([playerId, score]) => (
            <Text key={playerId} style={styles.scoreText}>
              {playerId === myUserId ? 'You' : `@${opponent.username}`}: {score} pts
            </Text>
          ))}
        </View>
      </View>
    );
  };

  const renderFinished = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Game Over</Text>
      <View style={styles.scoresRow}>
        {Object.entries(scores).map(([playerId, score]) => (
          <Text key={playerId} style={styles.finalScore}>
            {playerId === myUserId ? 'You' : `@${opponent.username}`}: {score} pts
          </Text>
        ))}
      </View>
      <TouchableOpacity style={styles.button} onPress={handleLeave}>
        <Text style={styles.buttonText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Song Association</Text>
      {gameState === 'voting' && renderVoting()}
      {gameState === 'waiting_vote' && renderWaitingVote()}
      {gameState === 'playing' && renderPlaying()}
      {gameState === 'submitted' && renderSubmitted()}
      {gameState === 'results' && renderResults()}
      {gameState === 'next_round' && renderSubmitted()}
      {gameState === 'finished' && renderFinished()}
      {gameState !== 'finished' && (
        <TouchableOpacity style={styles.leaveButton} onPress={handleLeave}>
          <Text style={styles.leaveText}>Leave Game</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 20, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 20 },
  section: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 8, textAlign: 'center' },
  sectionSubtitle: { fontSize: 14, color: '#888', marginBottom: 20, textAlign: 'center' },
  modeButton: { width: '100%', backgroundColor: '#2a2a3e', padding: 20, borderRadius: 12, marginBottom: 12 },
  modeButtonSelected: { backgroundColor: '#4a90d9' },
  modeButtonTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  modeButtonDesc: { color: '#aaa', fontSize: 13, lineHeight: 18 },
  opponentVoted: { color: '#4a90d9', marginTop: 15 },
  header: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 20 },
  roundText: { color: '#888', fontSize: 16 },
  timer: { backgroundColor: '#2a2a3e', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  timerUrgent: { backgroundColor: '#e74c3c' },
  timerText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  wordLabel: { color: '#888', fontSize: 14, marginBottom: 8 },
  word: { fontSize: 42, fontWeight: 'bold', color: '#fff', marginBottom: 30 },
  input: { width: '100%', backgroundColor: '#2a2a3e', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 12 },
  button: { width: '100%', backgroundColor: '#4a90d9', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonDisabled: { backgroundColor: '#2a2a3e' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  resultsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginVertical: 20 },
  resultCard: { flex: 1, alignItems: 'center', margin: 5, backgroundColor: '#2a2a3e', borderRadius: 12, padding: 12 },
  resultPlayer: { color: '#4a90d9', fontWeight: 'bold', marginBottom: 8 },
  albumArt: { width: 80, height: 80, borderRadius: 8, marginBottom: 8 },
  resultSong: { color: '#fff', fontWeight: 'bold', fontSize: 12, textAlign: 'center' },
  resultArtist: { color: '#888', fontSize: 11, textAlign: 'center', marginBottom: 6 },
  resultValid: { fontSize: 13, fontWeight: 'bold' },
  validTrue: { color: '#2ecc71' },
  validFalse: { color: '#e74c3c' },
  wordResult: { color: '#888', fontSize: 16, marginBottom: 10 },
  scoresRow: { alignItems: 'center', marginTop: 10 },
  scoreText: { color: '#fff', fontSize: 16, marginBottom: 4 },
  finalScore: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  leaveButton: { paddingVertical: 15, alignItems: 'center' },
  leaveText: { color: '#555', fontSize: 13 },
});