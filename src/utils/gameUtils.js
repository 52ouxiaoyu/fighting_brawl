// 游戏工具函数

// 伤害计算辅助函数
const calculateDamage = (attacker, target, damageMultiplier = 1, isCrit = false) => {
  const effectiveAttack = Math.max(1, (attacker.attack + attacker.tempAttackBuff - attacker.attackDebuff) + (attacker.rageTurns > 0 ? 5 : 0));
  const effectiveDefense = Math.max(0, (target.defense + target.tempDefenseBuff) - target.tempDefenseDebuff - (target.rageTurns > 0 ? 5 : 0));
  let damage = Math.max(1, Math.floor((effectiveAttack * damageMultiplier) - effectiveDefense));
  if (isCrit) damage *= 2;
  if (target.shieldActive) damage = Math.floor(damage * 0.5);
  return damage;
};

// 特殊技能库
export const SKILLS = [
  {
    id: 'superPunch',
    name: '超级拳',
    description: '用尽全力的一拳',
    effect: (attacker, target) => {
      const damage = calculateDamage(attacker, target, 1.5);
      target.hp = Math.max(0, target.hp - damage);
      let log = `${attacker.name}使用了超级拳，对${target.name}造成了${damage}点伤害！`;
      if (attacker.lifestealTurns > 0) {
        const healAmount = Math.floor(damage * 0.5);
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmount);
        log += ` 并吸取了${healAmount}点生命！`;
      }
      return log;
    },
    cooldown: 0
  },
  {
    id: 'heal',
    name: '治疗光波',
    description: '发射治愈光波',
    effect: (attacker) => {
      const healAmount = Math.floor(attacker.maxHp * 0.2);
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmount);
      return `${attacker.name}使用了治疗光波，恢复了${healAmount}点血量！`;
    },
    cooldown: 3
  },
  {
    id: 'shield',
    name: '盾牌格挡',
    description: '举起盾牌防御',
    effect: (attacker) => { attacker.shieldActive = true; attacker.shieldTurns = 1; return `${attacker.name}举起了盾牌，本回合受到的伤害减少50%！`; },
    cooldown: 2
  },
  {
    id: 'combo',
    name: '连击风暴',
    description: '快速连击',
    effect: (attacker, target) => {
      const damage1 = calculateDamage(attacker, target, 0.8);
      const damage2 = calculateDamage(attacker, target, 0.8);
      target.hp = Math.max(0, target.hp - damage1 - damage2);
      let log = `${attacker.name}发动了连击风暴，对${target.name}连续造成了${damage1}和${damage2}点伤害！`;
      if (attacker.lifestealTurns > 0) {
        const healAmount = Math.floor((damage1 + damage2) * 0.5);
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmount);
        log += `并吸取了${healAmount}点生命！`;
      }
      return log;
    },
    cooldown: 2
  },
  {
    id: 'taunt',
    name: '嘲讽',
    description: '激怒对手',
    effect: (attacker, target) => { target.taunted = true; return `${attacker.name}嘲讽了${target.name}，迫使${target.name}下回合必须攻击${attacker.name}！`; },
    cooldown: 2
  },
  {
    id: 'weaknessRay',
    name: '虚弱射线',
    description: '发射虚弱射线',
    effect: (attacker, target) => { target.tempDefenseDebuff = 3; target.debuffTurns = 2; return `${attacker.name}发射了虚弱射线，${target.name}的防御力下降了3点！`; },
    cooldown: 2
  },
  {
    id: 'criticalStrike',
    name: '暴击一击',
    description: '瞄准弱点的攻击',
    effect: (attacker, target) => {
      const damage = calculateDamage(attacker, target, 1, true);
      target.hp = Math.max(0, target.hp - damage);
      let log = `${attacker.name}使用了暴击一击，对${target.name}造成了${damage}点暴击伤害！`;
      if (attacker.lifestealTurns > 0) {
        const healAmount = Math.floor(damage * 0.5);
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmount);
        log += ` 并吸取了${healAmount}点生命！`;
      }
      return log;
    },
    cooldown: 3
  },
  {
    id: 'clone',
    name: '分身术',
    description: '制造分身',
    effect: (attacker) => { attacker.cloneActive = true; return `${attacker.name}使用了分身术，有50%的几率躲避下一次攻击！`; },
    cooldown: 3
  }
];

// 随机事件
export const RANDOM_EVENTS = {
  // Game Changers (Low Probability)
  HP_SWAP: { probability: 0.01, effect: (character, opponent) => { const charHpPercent = character.hp / character.maxHp; const oppHpPercent = opponent.hp / opponent.maxHp; character.hp = Math.floor(oppHpPercent * character.maxHp); opponent.hp = Math.floor(charHpPercent * opponent.maxHp); return `天地变色！一股神秘力量将${character.name}和${opponent.name}的血量按百分比交换了！`; } },
  ULTIMATE_EVOLUTION: { probability: 0.01, effect: (character) => { character.tempAttackBuff = 20; character.tempDefenseBuff = 10; character.tempBuffTurns = 3; character.hp = character.maxHp; return `${character.name}究极进化！所有属性大幅提升，血量完全恢复！`; } },
  SKILL_THIEF: { probability: 0.02, effect: (character, opponent) => { if (opponent.skills.length === 0) return `${opponent.name}已经没有技能可以偷了！`; const stolenSkillIndex = Math.floor(Math.random() * opponent.skills.length); const [stolenSkill] = opponent.skills.splice(stolenSkillIndex, 1); character.skills.push(stolenSkill); return `${character.name}化身技能大盗，偷走了${opponent.name}的【${stolenSkill.name}】技能！`; } },
  CEASE_AND_DESIST: { probability: 0.02, effect: (character, opponent) => { opponent.silencedTurns = 3; return `${character.name}向${opponent.name}发出了律师函警告！${opponent.name}在3回合内无法使用任何技能！`; } },

  // Positive Events
  ENERGY_DRINK: { probability: 0.04, effect: (character) => { character.tempAttackBuff = 5; character.tempBuffTurns = 2; return `${character.name}捡到了能量饮料，攻击力临时提升了5点！`; } },
  HAPPY_THOUGHT: { probability: 0.04, effect: (character) => { character.hp = Math.min(character.maxHp, character.hp + 10); return `${character.name}突然想起了开心的事，恢复了10点血量！`; } },
  INSPIRATION_FLASH: { probability: 0.03, effect: (character) => { character.skills.forEach(skill => { if (skill.currentCooldown > 0) skill.currentCooldown--; }); return `${character.name}突然灵光一闪，所有技能冷却减少1回合！`; } },
  GOD_OF_WEALTH: { probability: 0.03, effect: (character) => { character.lifestealTurns = 2; return `${character.name}被财神附体，获得了吸血能力！`; } },
  
  // Negative Events
  BANANA_PEEL: { probability: 0.04, effect: (character) => { character.stunned = true; return `${character.name}踩到了香蕉皮，本回合无法攻击！`; } },
  FALLING_POT: { probability: 0.02, effect: (character) => { character.hp = Math.max(0, character.hp - 20); return `一个花盆从天而降，砸在了${character.name}的头上，受到了20点伤害！`; } },
  BAD_LUCK: { probability: 0.04, effect: (character) => { character.attackDebuff = 3; character.attackDebuffTurns = 2; return `${character.name}走路平地摔，攻击力下降3点！`; } },
  UPSET_STOMACH: { probability: 0.03, effect: (character) => { character.poisonedTurns = 2; character.poisonDamage = 5; return `${character.name}似乎吃了不干净的东西，中毒了！`; } },
  DISTRACTED: { probability: 0.04, effect: (character) => { character.stunned = true; return `${character.name}的目光被场边的帅哥/美女吸引了，本回合无法攻击！`; } },

  // Mixed/Neutral Events
  GREASED_FEET: { probability: 0.04, effect: (character) => { character.cloneActive = true; return `${character.name}突然脚底抹油，有50%几率躲避下一次攻击！`; } },
  BURNING_WITH_RAGE: { probability: 0.03, effect: (character) => { character.rageTurns = 2; return `${character.name}怒火中烧，攻击力提升5点，但防御力也下降5点！`; } },
  JINX: { probability: 0.03, effect: (character, opponent) => { opponent.cloneActive = true; return `${character.name}对天祈祷（乌鸦嘴），${opponent.name}的下一次攻击有50%几率会失手！`; } },
  PIG_TEAMMATE: { probability: 0.02, effect: (character, opponent) => { const selfDamage = 10; opponent.hp = Math.max(0, opponent.hp - selfDamage); return `${opponent.name}突然犯傻，给了自己一拳，造成了${selfDamage}点伤害！`; } },
  WEATHER_CHANGE: { probability: 0.04, effect: () => `天气突然变化，但似乎什么也没发生...` },
};

// 随机生成角色
export const generateCharacter = (name) => {
  const maxHp = Math.floor(Math.random() * 101) + 100;
  const attack = Math.floor(Math.random() * 21) + 10;
  const defense = Math.floor(Math.random() * 11) + 5;
  const skillCount = Math.floor(Math.random() * 3) + 1;
  const shuffledSkills = [...SKILLS].sort(() => 0.5 - Math.random());
  const selectedSkills = shuffledSkills.slice(0, skillCount);
  const skillsWithCooldown = selectedSkills.map(skill => ({ ...skill, currentCooldown: 0 }));
  const characterEmojis = ['👨‍🦱', '👩‍🦰', '🧑‍🦳', '👨‍🦰', '👩‍🦱', '🧑‍🦱', '👨‍🦲', '👩‍🦲', '🧑‍🦲', '🦸', '🦹', '👮', '🧑‍🚒', '🧑‍🚀', '🧑‍🔬'];
  const emoji = characterEmojis[Math.floor(Math.random() * characterEmojis.length)];
  
  return {
    name, emoji, hp: maxHp, maxHp, attack, defense, skills: skillsWithCooldown,
    shieldActive: false, shieldTurns: 0, cloneActive: false, taunted: false, stunned: false,
    tempAttackBuff: 0, tempDefenseBuff: 0, tempBuffTurns: 0, debuffTurns: 0, 
    poisonedTurns: 0, poisonDamage: 0, attackDebuff: 0, attackDebuffTurns: 0, 
    lifestealTurns: 0, rageTurns: 0, silencedTurns: 0,
  };
};

// 普通攻击
export const performNormalAttack = (attacker, target) => {
  if (attacker.stunned) { attacker.stunned = false; return `${attacker.name}处于眩晕状态，无法攻击！`; }
  const wasCloning = target.cloneActive;
  if (wasCloning) target.cloneActive = false;
  if (wasCloning && Math.random() < 0.5) return `${target.name}的身法让他躲过了攻击！`;
  
  const isCritical = Math.random() < 0.2;
  const damage = calculateDamage(attacker, target, 1, isCritical);
  target.hp = Math.max(0, target.hp - damage);
  
  let log = `${attacker.name}对${target.name}发动了普通攻击，`;
  if (isCritical) log += `触发了暴击！`;
  log += `造成了${damage}点伤害！`;

  if (attacker.lifestealTurns > 0) {
    const healAmount = Math.floor(damage * 0.5);
    attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmount);
    log += ` 并吸取了${healAmount}点生命！`;
  }
  
  return log;
};

// 使用技能
export const useSkill = (skill, attacker, target) => {
  if (attacker.silencedTurns > 0) return `${attacker.name}被律师函警告了，无法使用技能！`;
  if (skill.currentCooldown > 0) return `技能【${skill.name}】还在冷却中！`;
  if (attacker.stunned) { attacker.stunned = false; return `${attacker.name}处于眩晕状态，无法使用技能！`; }
  
  const result = skill.effect(attacker, target);
  if (skill.cooldown > 0) skill.currentCooldown = skill.cooldown + 1;
  return result;
};

// 检查随机事件
export const checkRandomEvent = (character, opponent) => {
  const eventEntries = Object.values(RANDOM_EVENTS);
  const randomNumber = Math.random();
  let cumulativeProbability = 0;
  for (const event of eventEntries) {
    cumulativeProbability += event.probability;
    if (randomNumber <= cumulativeProbability) {
      return { description: event.effect(character, opponent) };
    }
  }
  return null;
};

// 更新战斗状态
export const updateBattleStatus = (characters) => {
  let logs = [];
  characters.forEach(character => {
    // Handle poison damage first
    if (character.poisonedTurns > 0) {
      character.hp = Math.max(0, character.hp - character.poisonDamage);
      logs.push(`${character.name}受到了${character.poisonDamage}点中毒伤害。`);
    }

    // Decrement all turn counters
    if (character.poisonedTurns > 0) character.poisonedTurns--;
    if (character.shieldTurns > 0) character.shieldTurns--;
    if (character.debuffTurns > 0) character.debuffTurns--;
    if (character.attackDebuffTurns > 0) character.attackDebuffTurns--;
    if (character.tempBuffTurns > 0) character.tempBuffTurns--;
    if (character.lifestealTurns > 0) character.lifestealTurns--;
    if (character.rageTurns > 0) character.rageTurns--;
    if (character.silencedTurns > 0) character.silencedTurns--;

    // Check for expired effects
    if (character.poisonedTurns === 0 && character.poisonDamage > 0) {
      character.poisonDamage = 0;
      logs.push(`${character.name}的中毒效果消失了。`);
    }
    if (character.shieldTurns === 0) character.shieldActive = false;
    if (character.debuffTurns === 0) character.tempDefenseDebuff = 0;
    if (character.attackDebuffTurns === 0) character.attackDebuff = 0;
    if (character.tempBuffTurns === 0) {
      character.tempAttackBuff = 0;
      character.tempDefenseBuff = 0;
    }

    // Reset one-turn effects
    character.taunted = false;
    
    // Update skill cooldowns
    character.skills.forEach(skill => {
      if (skill.currentCooldown > 0) skill.currentCooldown--;
    });
  });
  return logs;
};

// 检查战斗是否结束
export const checkBattleEnd = (characters) => {
  const aliveCharacters = characters.filter(char => char.hp > 0);
  if (aliveCharacters.length <= 1) {
    return { ended: true, winner: aliveCharacters.length === 1 ? aliveCharacters[0] : null };
  }
  return { ended: false, winner: null };
};
