import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { generateCharacter } from '../utils/gameUtils';

const CharacterDisplayScreen = ({ navigation, route }) => {
  const { player1Name, player2Name } = route.params;
  const [character1, setCharacter1] = useState(null);
  const [character2, setCharacter2] = useState(null);

  useEffect(() => {
    // 生成角色
    setCharacter1(generateCharacter(player1Name));
    setCharacter2(generateCharacter(player2Name));
  }, [player1Name, player2Name]);

  const handleRegenerate = (player) => {
    if (player === 1) {
      setCharacter1(generateCharacter(player1Name));
    } else {
      setCharacter2(generateCharacter(player2Name));
    }
  };

  const handleStartBattle = () => {
    navigation.navigate('Battle', {
      character1: { ...character1 },
      character2: { ...character2 },
    });
  };

  if (!character1 || !character2) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>正在生成角色...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>角色属性</Text>
        <Text style={styles.subtitle}>准备好了吗？开始战斗吧！</Text>

        <View style={styles.charactersContainer}>
          {/* 角色1 */}
          <View style={styles.characterCard}>
            <Text style={styles.characterEmoji}>{character1.emoji}</Text>
            <Text style={styles.characterName}>{character1.name}</Text>
            
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>生命值</Text>
                <Text style={styles.statValue}>{character1.hp}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>攻击力</Text>
                <Text style={styles.statValue}>{character1.attack}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>防御力</Text>
                <Text style={styles.statValue}>{character1.defense}</Text>
              </View>
            </View>

            <Text style={styles.skillsTitle}>技能：</Text>
            <View style={styles.skillsContainer}>
              {character1.skills.map((skill, index) => (
                <View key={index} style={styles.skillCard}>
                  <Text style={styles.skillName}>{skill.name}</Text>
                  <Text style={styles.skillDescription}>{skill.description}</Text>
                  {skill.cooldown > 0 && (
                    <Text style={styles.skillCooldown}>冷却: {skill.cooldown}回合</Text>
                  )}
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.regenerateButton}
              onPress={() => handleRegenerate(1)}
            >
              <Text style={styles.regenerateButtonText}>重新生成</Text>
            </TouchableOpacity>
          </View>

          {/* VS 标志 */}
          <View style={styles.vsContainer}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          {/* 角色2 */}
          <View style={[styles.characterCard, styles.characterCard2]}>
            <Text style={styles.characterEmoji}>{character2.emoji}</Text>
            <Text style={styles.characterName}>{character2.name}</Text>
            
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>生命值</Text>
                <Text style={styles.statValue}>{character2.hp}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>攻击力</Text>
                <Text style={styles.statValue}>{character2.attack}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>防御力</Text>
                <Text style={styles.statValue}>{character2.defense}</Text>
              </View>
            </View>

            <Text style={styles.skillsTitle}>技能：</Text>
            <View style={styles.skillsContainer}>
              {character2.skills.map((skill, index) => (
                <View key={index} style={styles.skillCard}>
                  <Text style={styles.skillName}>{skill.name}</Text>
                  <Text style={styles.skillDescription}>{skill.description}</Text>
                  {skill.cooldown > 0 && (
                    <Text style={styles.skillCooldown}>冷却: {skill.cooldown}回合</Text>
                  )}
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.regenerateButton}
              onPress={() => handleRegenerate(2)}
            >
              <Text style={styles.regenerateButtonText}>重新生成</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.backButton]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>返回</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.battleButton]}
            onPress={handleStartBattle}
            activeOpacity={0.8}
          >
            <Text style={styles.battleButtonText}>开始战斗！</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#757575',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF5722',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#757575',
    marginBottom: 30,
    textAlign: 'center',
  },
  charactersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  characterCard: {
    flex: 1,
    backgroundColor: '#FFF3E0',
    borderRadius: 15,
    padding: 20,
    marginHorizontal: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  characterCard2: {
    backgroundColor: '#E3F2FD',
  },
  characterEmoji: {
    fontSize: 60,
    alignSelf: 'center',
    marginBottom: 10,
  },
  characterName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  statsContainer: {
    marginBottom: 20,
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF5722',
  },
  skillsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  skillsContainer: {
    marginBottom: 15,
  },
  skillCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  skillName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF5722',
  },
  skillDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  skillCooldown: {
    fontSize: 11,
    color: '#FF9800',
    marginTop: 4,
  },
  vsContainer: {
    alignSelf: 'center',
    paddingHorizontal: 10,
  },
  vsText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F44336',
  },
  regenerateButton: {
    backgroundColor: '#FF9800',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
  },
  regenerateButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    marginBottom: 40,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  backButton: {
    backgroundColor: '#757575',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  battleButton: {
    backgroundColor: '#F44336',
  },
  battleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CharacterDisplayScreen;