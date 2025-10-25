import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  performNormalAttack,
  useSkill,
  checkRandomEvent,
  updateBattleStatus,
  checkBattleEnd,
} from '../utils/gameUtils';
import { playSound, SOUND_TYPES } from '../utils/soundManager';

const BattleScreen = ({ navigation, route }) => {
  const { character1, character2 } = route.params;
  const [combatants, setCombatants] = useState([{ ...character1 }, { ...character2 }]);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [battleLog, setBattleLog] = useState([`战斗开始！${character1.name} vs ${character2.name}`]);
  const [isBattleEnded, setIsBattleEnded] = useState(false);
  
  const scrollViewRef = useRef(null);
  const isProcessingTurn = useRef(false);
  const turnAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => scrollViewRef.current.scrollToEnd({ animated: true }), 100);
    }
  }, [battleLog]);

  useEffect(() => {
    if (isBattleEnded) return;

    const turnTimeout = setTimeout(() => {
      processTurn();
    }, 4000);

    return () => clearTimeout(turnTimeout);
  }, [currentTurn, isBattleEnded]);

  useEffect(() => {
    turnAnimation.setValue(0);
    Animated.timing(turnAnimation, {
      toValue: 1,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [currentTurn]);

  const processTurn = () => {
    if (isProcessingTurn.current || isBattleEnded) return;
    isProcessingTurn.current = true;

    const newCombatants = combatants.map(c => ({ ...c, skills: c.skills.map(s => ({...s})) }));
    const attacker = newCombatants[currentTurn];
    const defender = newCombatants[currentTurn === 0 ? 1 : 0];
    let logMessages = [];

    const decideAction = () => {
      if (attacker.stunned) return { action: 'stunned' };
      if (attacker.taunted) return { action: 'attack' };
      if (attacker.silencedTurns > 0) return { action: 'attack' }; // Can't use skills if silenced

      const availableSkills = attacker.skills.map((skill, index) => ({ ...skill, index })).filter(s => s.currentCooldown === 0);
      if (availableSkills.length > 0 && Math.random() < 0.5) {
        const randomSkill = availableSkills[Math.floor(Math.random() * availableSkills.length)];
        return { action: 'skill', skillIndex: randomSkill.index };
      }
      return { action: 'attack' };
    };

    let { action, skillIndex } = decideAction();

    const randomEvent = checkRandomEvent(attacker, defender);
    if (randomEvent) {
      logMessages.push(randomEvent.description);
      if (attacker.stunned) action = 'stunned';
    }

    if (action === 'attack') {
      const attackResult = performNormalAttack(attacker, defender);
      logMessages.push(attackResult);
      playSound(SOUND_TYPES.ATTACK);
      if (attackResult.includes('暴击')) playSound(SOUND_TYPES.CRITICAL);
    } else if (action === 'skill' && skillIndex !== null) {
      const skillResult = useSkill(attacker.skills[skillIndex], attacker, defender);
      logMessages.push(skillResult);
      playSound(SOUND_TYPES.SKILL);
      if (skillResult.includes('恢复')) playSound(SOUND_TYPES.HEAL);
    } else if (action === 'stunned') {
      logMessages.push(`${attacker.name}处于眩晕状态，无法行动！`);
      attacker.stunned = false;
    }

    const poisonLogs = updateBattleStatus(newCombatants);
    logMessages.push(...poisonLogs);

    const finalLog = [...battleLog, ...logMessages];
    setBattleLog(finalLog);
    setCombatants(newCombatants);

    const battleResult = checkBattleEnd(newCombatants);
    if (battleResult.ended) {
      setIsBattleEnded(true);
      setTimeout(() => {
        navigation.replace('Victory', {
          winner: battleResult.winner,
          combatants: newCombatants,
          battleLog: finalLog,
        });
      }, 1000);
    } else {
      setCurrentTurn(prev => (prev === 0 ? 1 : 0));
      isProcessingTurn.current = false;
    }
  };

  const player1 = combatants[0];
  const player2 = combatants[1];

  if (!player1 || !player2) {
    return <SafeAreaView style={styles.container}><ActivityIndicator size="large" color="#FF5722" /></SafeAreaView>;
  }

  const renderHealthBar = (character) => {
    const healthPercentage = (character.hp / character.maxHp) * 100;
    return (
      <View style={styles.healthBarContainer}>
        <View style={styles.healthBarBackground}>
          <View
            style={[
              styles.healthBarFill,
              {
                width: `${healthPercentage}%`,
                backgroundColor: healthPercentage > 50 ? '#4CAF50' : healthPercentage > 20 ? '#FF9800' : '#F44336',
              },
            ]}
          />
        </View>
        <Text style={styles.healthText}>{character.hp} / {character.maxHp}</Text>
      </View>
    );
  };

  const renderStatusEffects = (character) => (
    <View style={styles.statusEffectsContainer}>
      {character.shieldActive && <View style={styles.statusEffect}><Text style={styles.statusEffectText}>🛡️</Text></View>}
      {character.cloneActive && <View style={styles.statusEffect}><Text style={styles.statusEffectText}>👥</Text></View>}
      {character.stunned && <View style={styles.statusEffect}><Text style={styles.statusEffectText}>😵</Text></View>}
      {character.taunted && <View style={styles.statusEffect}><Text style={styles.statusEffectText}>😠</Text></View>}
      {character.silencedTurns > 0 && <View style={[styles.statusEffect, styles.silenceEffect]}><Text style={styles.statusEffectText}>🤫</Text></View>}
      {character.poisonedTurns > 0 && <View style={[styles.statusEffect, styles.poisonEffect]}><Text style={styles.statusEffectText}>🤢</Text></View>}
      {character.lifestealTurns > 0 && <View style={[styles.statusEffect, styles.lifestealEffect]}><Text style={styles.statusEffectText}>🧛</Text></View>}
      {character.rageTurns > 0 && <View style={[styles.statusEffect, styles.rageEffect]}><Text style={styles.statusEffectText}>😡</Text></View>}
    </View>
  );

  const getPlayerStyle = (playerIndex) => {
    if (playerIndex !== currentTurn || isBattleEnded) return styles.characterContainer;
    const borderColor = turnAnimation.interpolate({ inputRange: [0, 1], outputRange: ['#FAFAFA', '#FF5722'] });
    return [styles.characterContainer, { borderColor, borderWidth: 2 }];
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topSection}>
        <View style={styles.playersContainer}>
          <Animated.View style={getPlayerStyle(0)}>
            <Text style={styles.characterEmoji}>{player1.emoji}</Text>
            <Text style={styles.characterName}>{player1.name}</Text>
            {renderHealthBar(player1)}
            {renderStatusEffects(player1)}
          </Animated.View>

          <View style={styles.vsContainer}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          <Animated.View style={getPlayerStyle(1)}>
            <Text style={styles.characterEmoji}>{player2.emoji}</Text>
            <Text style={styles.characterName}>{player2.name}</Text>
            {renderHealthBar(player2)}
            {renderStatusEffects(player2)}
          </Animated.View>
        </View>
        <Text style={styles.turnIndicator}>{isBattleEnded ? '战斗结束' : `${combatants[currentTurn].name} 的回合`}</Text>
      </View>

      <View style={styles.logContainer}>
        <ScrollView ref={scrollViewRef} style={styles.logScrollView} contentContainerStyle={styles.logContent}>
          {battleLog.map((log, index) => <Text key={index} style={styles.logText}>{log}</Text>)}
          {isProcessingTurn.current && <ActivityIndicator size="small" color="#FF5722" style={styles.loader} />}
        </ScrollView>
      </View>

      <TouchableOpacity style={styles.exitButton} onPress={() => {
        if (isBattleEnded) { navigation.navigate('Main'); return; }
        Alert.alert('确认退出', '确定要退出战斗吗？战斗将不会被保存。', [
          { text: '取消', style: 'cancel' },
          { text: '退出', onPress: () => navigation.navigate('Main') },
        ]);
      }}>
        <Text style={styles.exitButtonText}>退出战斗</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  topSection: { flex: 1, padding: 10 },
  playersContainer: { 
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  characterContainer: { 
    flex: 1,
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
    marginHorizontal: 5,
  },
  characterEmoji: { fontSize: 60, marginBottom: 10 },
  characterName: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 10, textAlign: 'center' },
  healthBarContainer: { width: '100%', marginBottom: 10 },
  healthBarBackground: { width: '100%', height: 20, backgroundColor: '#E0E0E0', borderRadius: 10, overflow: 'hidden' },
  healthBarFill: { height: '100%', borderRadius: 10 },
  healthText: { fontSize: 12, color: '#666', textAlign: 'center', marginTop: 4 },
  vsContainer: { alignItems: 'center', paddingHorizontal: 10 },
  vsText: { fontSize: 24, fontWeight: 'bold', color: '#F44336' },
  turnIndicator: { fontSize: 16, color: '#FF5722', textAlign: 'center', padding: 10 },
  statusEffectsContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 10, minHeight: 30 },
  statusEffect: { backgroundColor: '#FFECB3', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 15, margin: 2 },
  poisonEffect: { backgroundColor: '#C8E6C9' },
  lifestealEffect: { backgroundColor: '#FFCDD2' },
  rageEffect: { backgroundColor: '#D1C4E9' },
  silenceEffect: { backgroundColor: '#E0E0E0' },
  statusEffectText: { fontSize: 18 },
  logContainer: { height: 250, backgroundColor: '#F5F5F5', borderTopWidth: 1, borderTopColor: '#E0E0E0' },
  logScrollView: { flex: 1 },
  logContent: { padding: 15 },
  logText: { fontSize: 14, color: '#333', marginBottom: 8 },
  loader: { marginTop: 10 },
  exitButton: { position: 'absolute', top: 50, right: 20, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: 'rgba(0, 0, 0, 0.5)', borderRadius: 20 },
  exitButtonText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});

export default BattleScreen;