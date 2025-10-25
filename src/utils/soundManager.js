// 音效管理器
// 注：在实际使用时，需要从expo-av导入Audio API

// 模拟音效函数，实际项目中需要使用expo-av的Audio API
let soundEnabled = true;

// 音效类型枚举
export const SOUND_TYPES = {
  ATTACK: 'attack',
  SKILL: 'skill',
  VICTORY: 'victory',
  DEFEAT: 'defeat',
  BUTTON: 'button',
  CRITICAL: 'critical',
  HEAL: 'heal',
};

// 播放音效函数（模拟实现）
export const playSound = async (soundType) => {
  if (!soundEnabled) return;
  
  try {
    // 这里应该使用expo-av的Audio API来播放实际的音效
    // 由于是模拟，我们只打印日志
    console.log(`播放音效: ${soundType}`);
    
    // 实际代码应该类似：
    /*
    const { sound } = await Audio.Sound.createAsync(
      soundFiles[soundType],
      { shouldPlay: true }
    );
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync();
      }
    });
    */
  } catch (error) {
    console.error('播放音效失败:', error);
  }
};

// 切换音效开关
export const toggleSound = () => {
  soundEnabled = !soundEnabled;
  return soundEnabled;
};

// 获取音效开关状态
export const isSoundEnabled = () => {
  return soundEnabled;
};

// 模拟音效文件映射（实际项目中需要真实的音效文件）
// 注释掉实际的require，避免应用崩溃
const soundFiles = {
  [SOUND_TYPES.ATTACK]: null, // require('../../assets/sounds/attack.mp3'),
  [SOUND_TYPES.SKILL]: null, // require('../../assets/sounds/skill.mp3'),
  [SOUND_TYPES.VICTORY]: null, // require('../../assets/sounds/victory.mp3'),
  [SOUND_TYPES.DEFEAT]: null, // require('../../assets/sounds/defeat.mp3'),
  [SOUND_TYPES.BUTTON]: null, // require('../../assets/sounds/button.mp3'),
  [SOUND_TYPES.CRITICAL]: null, // require('../../assets/sounds/critical.mp3'),
  [SOUND_TYPES.HEAL]: null, // require('../../assets/sounds/heal.mp3'),
};