import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { toggleSound, isSoundEnabled } from '../utils/soundManager';

const MainScreen = ({ navigation }) => {
  const [soundEnabled, setSoundEnabled] = useState(isSoundEnabled());

  const handleToggleSound = () => {
    const newStatus = toggleSound();
    setSoundEnabled(newStatus);
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <View style={styles.content}>
        <Text style={styles.title}>好友大乱斗</Text>
        <Text style={styles.subtitle}>Friendly Brawl</Text>
        
        <View style={styles.charactersContainer}>
          <Text style={styles.characterEmoji}>👊</Text>
          <Text style={styles.vsText}>VS</Text>
          <Text style={styles.characterEmoji}>🥊</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.soundToggle} 
          onPress={handleToggleSound}
          activeOpacity={0.8}
        >
          <Text style={styles.soundToggleText}>{soundEnabled ? '🔊' : '🔇'}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.button} 
          onPress={() => navigation.navigate('CharacterInput')}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>开始游戏</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]} 
          onPress={() => alert('游戏说明\n\n1. 输入两个角色的名字\n2. 系统会随机生成角色属性和技能\n3. 点击开始战斗，角色会轮流发动攻击\n4. 血量归零的一方失败\n\n祝你们玩得开心！')}
          activeOpacity={0.8}
        >
          <Text style={styles.secondaryButtonText}>游戏说明</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FF5722',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#757575',
    marginBottom: 50,
    fontStyle: 'italic',
  },
  charactersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
  },
  characterEmoji: {
    fontSize: 80,
    marginHorizontal: 20,
  },
  vsText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#F44336',
    marginHorizontal: 20,
  },
  button: {
    backgroundColor: '#FF5722',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginVertical: 10,
    minWidth: 200,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#FF5722',
    elevation: 1,
  },
  secondaryButtonText: {
    color: '#FF5722',
    fontSize: 16,
    fontWeight: 'bold',
  },
  soundToggle: {
    position: 'absolute',
    top: 20,
    right: 20,
    padding: 10,
    backgroundColor: '#FFECB3',
    borderRadius: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  soundToggleText: {
    fontSize: 24,
  },
});

export default MainScreen;