import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { playSound, SOUND_TYPES } from '../utils/soundManager';

const VictoryScreen = ({ navigation, route }) => {
  const { winner, combatants, battleLog } = route.params;
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (winner) {
      playSound(SOUND_TYPES.VICTORY);
    }
  }, [winner]);

  useEffect(() => {
    let attackCount = 0;
    let skillCount = 0;
    battleLog.forEach(log => {
      if (log.includes('发动了普通攻击')) attackCount++;
      if (log.includes('使用了')) skillCount++;
    });
    
    setStats({
      attackCount,
      skillCount,
      turnCount: Math.ceil((attackCount + skillCount) / 2),
    });
  }, [battleLog]);

  const renderResult = () => {
    if (winner) {
      return (
        <View style={styles.victoryContainer}>
          <Text style={styles.victoryEmoji}>🎉</Text>
          <Text style={styles.victoryTitle}>胜利！</Text>
          <Text style={styles.winnerText}>{winner.name} 获得了胜利！</Text>
        </View>
      );
    }
    return (
      <View style={styles.victoryContainer}>
        <Text style={styles.victoryEmoji}>🤝</Text>
        <Text style={styles.victoryTitle}>平局！</Text>
        <Text style={styles.winnerText}>双方势均力敌！</Text>
      </View>
    );
  };

  const renderParticipants = () => (
    <View style={styles.participantsContainer}>
      {combatants.map((char, index) => (
        <View key={index} style={styles.characterCard}>
          <Text style={styles.characterEmoji}>{char.emoji}</Text>
          <Text style={styles.characterName}>{char.name}</Text>
          <Text style={styles.hpText}>HP: {char.hp} / {char.maxHp}</Text>
          {winner && winner.name === char.name && (
            <Text style={styles.winnerBadge}>胜利者</Text>
          )}
          {!winner && <Text style={styles.drawBadge}>平局</Text>}
        </View>
      ))}
    </View>
  );

  const renderStats = () => {
    if (!stats) return null;
    return (
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>战斗统计</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>总回合数</Text>
            <Text style={styles.statValue}>{stats.turnCount}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>总攻击数</Text>
            <Text style={styles.statValue}>{stats.attackCount}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>总技能数</Text>
            <Text style={styles.statValue}>{stats.skillCount}</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {renderResult()}
        {renderParticipants()}
        {renderStats()}
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.playAgainButton]}
            onPress={() => navigation.replace('CharacterInput')}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>重新开始</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.homeButton]}
            onPress={() => navigation.popToTop() }
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>返回主页</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  victoryContainer: { alignItems: 'center', marginBottom: 20 },
  victoryEmoji: { fontSize: 80, marginBottom: 10 },
  victoryTitle: { fontSize: 36, fontWeight: 'bold', color: '#FF5722', marginBottom: 10 },
  winnerText: { fontSize: 22, color: '#333', textAlign: 'center' },
  participantsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 20 },
  characterCard: { alignItems: 'center', padding: 15, backgroundColor: '#FFF3E0', borderRadius: 15, width: '45%', elevation: 3 },
  characterEmoji: { fontSize: 60, marginBottom: 10 },
  characterName: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  hpText: { fontSize: 14, color: '#666', marginBottom: 10 },
  winnerBadge: { backgroundColor: '#4CAF50', color: '#fff', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: 'bold' },
  drawBadge: { backgroundColor: '#757575', color: '#fff', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: 'bold' },
  statsContainer: { backgroundColor: '#F5F5F5', borderRadius: 15, padding: 20, marginVertical: 20 },
  statsTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 15, textAlign: 'center' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 15, width: '30%', elevation: 2 },
  statLabel: { fontSize: 14, color: '#666', marginBottom: 5 },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#FF5722' },
  buttonContainer: { marginTop: 20 },
  button: { paddingVertical: 15, borderRadius: 25, alignItems: 'center', marginBottom: 15, elevation: 3 },
  playAgainButton: { backgroundColor: '#F44336' },
  homeButton: { backgroundColor: '#757575' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});

export default VictoryScreen;