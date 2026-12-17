class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  takeDamage(damage) {
    if (this.durability === Infinity) {
      return;
    }

    this.durability = Math.max(0, this.durability - damage);
  }

  getDamage() {
    if (this.durability <= 0) {
      return 0;
    }

    if (this.durability >= this.initDurability * 0.3) {
      return this.attack;
    }

    return this.attack / 2;
  }

  isBroken() {
    return this.durability === 0;
  }
}

class Arm extends Weapon {
  constructor() {
    super('Рука', 1, Infinity, 1);
  }
}

class Bow extends Weapon {
  constructor() {
    super('Лук', 10, 200, 3);
  }
}

class Sword extends Weapon {
  constructor() {
    super('Меч', 25, 500, 1);
  }
}

class Knife extends Weapon {
  constructor() {
    super('Нож', 5, 300, 1);
  }
}

class Staff extends Weapon {
  constructor() {
    super('Посох', 8, 300, 2);
  }
}

class LongBow extends Bow {
  constructor() {
    super();
    this.name = 'Длинный лук';
    this.attack = 15;
    this.range = 4;
  }
}

class Axe extends Sword {
  constructor() {
    super();
    this.name = 'Секира';
    this.attack = 27;
    this.durability = 800;
    this.initDurability = 800;
  }
}

class StormStaff extends Staff {
  constructor() {
    super();
    this.name = 'Посох Бури';
    this.attack = 10;
    this.range = 3;
  }
}

class Player {
  constructor(position, name) {
    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;

    this.maxLife = this.life;
    this.maxMagic = this.magic;

    this.weaponClasses = [Arm];
    this.weaponIndex = 0;
  }

  log(message) {
    if (Player.verbose) {
      console.log(message);
    }
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance <= 0 || distance > this.weapon.range) {
      return 0;
    }

    return ((this.attack + this.weapon.getDamage()) * this.getLuck()) / distance;
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - damage);
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    const delta = Math.min(Math.abs(distance), this.speed);
    this.position -= delta;
  }

  moveRight(distance) {
    const delta = Math.min(Math.abs(distance), this.speed);
    this.position += delta;
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      this.checkWeapon();
      this.log(`${this.name} заблокировал удар. Прочность оружия: ${this.weapon.durability}`);
      return;
    }

    if (this.dodged()) {
      this.log(`${this.name} уклонился от атаки`);
      return;
    }

    this.takeDamage(damage);
    this.log(`${this.name} получил ${damage.toFixed(2)} урона. Жизнь: ${this.life.toFixed(2)}`);
  }

  checkWeapon() {
    if (this.weapon.isBroken() && this.weaponIndex < this.weaponClasses.length - 1) {
      this.weaponIndex += 1;
      this.weapon = new this.weaponClasses[this.weaponIndex]();
      this.log(`${this.name} сменил оружие на ${this.weapon.name}`);
    }
  }

  tryAttack(enemy) {
    const distance = Math.abs(this.position - enemy.position);

    if (distance > this.weapon.range) {
      this.log(`${this.name} не достаёт до ${enemy.name}`);
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());

    const effectiveDistance = distance === 0 ? 1 : distance;
    let damage = this.getDamage(effectiveDistance);

    if (distance === 0) {
      enemy.position += 1;
      damage *= 2;
    }

    enemy.takeAttack(damage);
    this.checkWeapon();

    this.log(`${this.name} атакует ${enemy.name} на ${damage.toFixed(2)}`);
  }

  chooseEnemy(players) {
    const enemies = players.filter((player) => player !== this && !player.isDead());

    if (enemies.length === 0) {
      return null;
    }

    return enemies.reduce((minEnemy, player) => {
      return player.life < minEnemy.life ? player : minEnemy;
    }, enemies[0]);
  }

  moveToEnemy(enemy) {
    if (!enemy) {
      return;
    }

    const distance = enemy.position - this.position;

    if (distance !== 0) {
      this.move(distance);
    }
  }

  turn(players) {
    this.checkWeapon();

    const enemy = this.chooseEnemy(players);

    if (!enemy) {
      return;
    }

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }
}

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.speed = 2;
    this.description = 'Воин';

    this.weaponClasses = [Sword, Knife, Arm];
    this.weaponIndex = 0;
    this.weapon = new Sword();

    this.maxLife = this.life;
    this.maxMagic = this.magic;
  }

  takeDamage(damage) {
    if (this.life < this.maxLife * 0.5 && this.getLuck() > 0.8 && this.magic > 0) {
      const magicDamage = Math.min(this.magic, damage);
      this.magic -= magicDamage;

      const restDamage = damage - magicDamage;

      if (restDamage > 0) {
        this.life = Math.max(0, this.life - restDamage);
      }
    } else {
      super.takeDamage(damage);
    }
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';

    this.weaponClasses = [Bow, Knife, Arm];
    this.weaponIndex = 0;
    this.weapon = new Bow();

    this.maxLife = this.life;
    this.maxMagic = this.magic;
  }

  getDamage(distance) {
    if (distance <= 0 || distance > this.weapon.range) {
      return 0;
    }

    const weaponDamage = this.weapon.getDamage();
    const luck = this.getLuck();

    return ((this.attack + weaponDamage) * luck * distance) / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.magic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';

    this.weaponClasses = [Staff, Knife, Arm];
    this.weaponIndex = 0;
    this.weapon = new Staff();

    this.maxLife = this.life;
    this.maxMagic = this.magic;
  }

  takeDamage(damage) {
    if (this.magic > this.maxMagic * 0.5) {
      this.life = Math.max(0, this.life - damage / 2);
      this.magic = Math.max(0, this.magic - 12);
    } else {
      super.takeDamage(damage);
    }
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';

    this.weaponClasses = [Axe, Knife, Arm];
    this.weaponIndex = 0;
    this.weapon = new Axe();

    this.maxLife = this.life;
    this.maxMagic = this.magic;

    this.hitCount = 0;
  }

  takeDamage(damage) {
    this.hitCount += 1;

    if (this.hitCount % 6 === 0 && this.getLuck() > 0.5) {
      damage *= 0.5;
    }

    super.takeDamage(damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';

    this.weaponClasses = [LongBow, Knife, Arm];
    this.weaponIndex = 0;
    this.weapon = new LongBow();

    this.maxLife = this.life;
    this.maxMagic = this.magic;
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';

    this.weaponClasses = [StormStaff, Knife, Arm];
    this.weaponIndex = 0;
    this.weapon = new StormStaff();

    this.maxLife = this.life;
    this.maxMagic = this.magic;
  }

  getDamage(distance) {
    if (distance <= 0 || distance > this.weapon.range) {
      return 0;
    }

    const luck = this.getLuck();
    let damage = ((this.attack + this.weapon.getDamage()) * luck) / distance;

    if (this.magic > 0 && luck > 0.6) {
      damage *= 1.5;
    }

    return damage;
  }
}

Player.verbose = true;

function play(players) {
  if (!players || players.length === 0) {
    return null;
  }

  let alive = players.filter((player) => !player.isDead());
  let turns = 0;

  while (alive.length > 1 && turns < 10000) {
    turns += 1;

    for (const player of [...alive]) {
      if (player.isDead()) {
        continue;
      }

      const currentAlive = players.filter((p) => !p.isDead());

      if (currentAlive.length <= 1) {
        break;
      }

      player.turn(currentAlive);
    }

    alive = players.filter((player) => !player.isDead());
  }

  const winner = alive[0] || null;

  if (Player.verbose && winner) {
    console.log(`Победитель: ${winner.name}`);
  }

  return winner;
}

module.exports = {
  Weapon,
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff,
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge,
  play,
};
