import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CharacterInputScreen = ({ navigation }) => {
  const [player1Name, setPlayer1Name] = useState('');
  const [player2Name, setPlayer2Name] = useState('');
  const [error, setError] = useState('');

  // 预设的有趣名字
  const nameSuggestions = [
    '拳王张三', '武林高手李四', '格斗大师王五', '无敌小霸王',
    '功夫熊猫', '拳击小兔', '飞毛腿', '铁头娃', '闪电侠',
    '大力士', '超级英雄', '金刚狼', '蜘蛛侠', '蝙蝠侠',
    '李小龙', '叶问', '霍元甲', '黄飞鸿', '张三丰'
  ];

  const handleGenerateRandomName = (player) => {
    const randomName = nameSuggestions[Math.floor(Math.random() * nameSuggestions.length)];
    if (player === 1) {
      setPlayer1Name(randomName);
    } else {
      setPlayer2Name(randomName);
    }
    setError('');
  };

  const handleNext = () => {
    if (!player1Name.trim()) {
      setError('请输入玩家1的名字');
      return;
    }
    if (!player2Name.trim()) {
      setError('请输入玩家2的名字');
      return;
    }
    if (player1Name.trim() === player2Name.trim()) {
      setError('两个玩家的名字不能相同');
      return;
    }

    navigation.navigate('CharacterDisplay', {
      player1Name: player1Name.trim(),
      player2Name: player2Name.trim(),
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>输入角色名字</Text>
          <Text style={styles.subtitle}>为你的战士取个酷炫的名字吧！</Text>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>玩家 1</Text>
            <TextInput
              style={styles.input}
              value={player1Name}
              onChangeText={(text) => {
                setPlayer1Name(text);
                setError('');
              }}
              placeholder="请输入名字"
              placeholderTextColor="#999"
              maxLength={10}
            />
            <TouchableOpacity
              style={styles.suggestButton}
              onPress={() => handleGenerateRandomName(1)}
            >
              <Text style={styles.suggestButtonText}>随机名字</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>玩家 2</Text>
            <TextInput
              style={styles.input}
              value={player2Name}
              onChangeText={(text) => {
                setPlayer2Name(text);
                setError('');
              }}
              placeholder="请输入名字"
              placeholderTextColor="#999"
              maxLength={10}
            />
            <TouchableOpacity
              style={styles.suggestButton}
              onPress={() => handleGenerateRandomName(2)}
            >
              <Text style={styles.suggestButtonText}>随机名字</Text>
            </TouchableOpacity>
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
              style={[styles.button, styles.nextButton]}
              onPress={handleNext}
              activeOpacity={0.8}
            >
              <Text style={styles.nextButtonText}>下一步</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.suggestionsTitle}>名字灵感：</Text>
          <View style={styles.suggestionsContainer}>
            {nameSuggestions.slice(0, 6).map((name, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestionChip}
                onPress={() => {
                  if (player1Name && !player2Name) {
                    setPlayer2Name(name);
                  } else {
                    setPlayer1Name(name);
                  }
                  setError('');
                }}
              >
                <Text style={styles.suggestionChipText}>{name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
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
  errorText: {
    color: '#F44336',
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 25,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#FAFAFA',
  },
  suggestButton: {
    position: 'absolute',
    right: 10,
    top: 30,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FF9800',
    borderRadius: 15,
  },
  suggestButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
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
  nextButton: {
    backgroundColor: '#FF5722',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 30,
    marginBottom: 15,
  },
  suggestionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 30,
  },
  suggestionChip: {
    backgroundColor: '#FFECB3',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 10,
    marginBottom: 10,
  },
  suggestionChipText: {
    color: '#E65100',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default CharacterInputScreen;