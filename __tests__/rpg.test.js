const {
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
} = require('../src/rpg');

function mockRandom(value) {
  jest.spyOn(Math, 'random').mockReturnValue(value);
}

beforeEach(() => {
  Player.verbose = false;
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Weapon', () => {
  test('takeDamage, getDamage, isBroken', () => {
    const weapon = new Weapon('Старый меч', 20, 10, 1);

    expect(weapon.name).toBe('Старый меч');
    expect(weapon.attack).toBe(20);
    expect(weapon.durability).toBe(10);
    expect(weapon.initDurability).toBe(10);
    expect(weapon.range).toBe(1);

    weapon.takeDamage(5);
    expect(weapon.durability).toBe(5);

    weapon.takeDamage(50);
    expect(weapon.durability).toBe(0);
    expect(weapon.getDamage()).toBe(0);
    expect(weapon.isBroken()).toBe(true);
  });

  test('Arm has Infinity durability', () => {
    const arm = new Arm();

    expect(arm.name).toBe('Рука');
    expect(arm.attack).toBe(1);
    expect(arm.durability).toBe(Infinity);
    expect(arm.initDurability).toBe(Infinity);
    expect(arm.range).toBe(1);

    arm.takeDamage(20);
    expect(arm.durability).toBe(Infinity);
    expect(arm.getDamage()).toBe(1);
    expect(arm.isBroken()).toBe(false);
  });

  test('Bow damage thresholds', () => {
    const bow = new Bow();

    expect(bow.getDamage()).toBe(10);

    bow.takeDamage(100);
    expect(bow.durability).toBe(100);
    expect(bow.getDamage()).toBe(10);

    bow.takeDamage(50);
    expect(bow.durability).toBe(50);
    expect(bow.getDamage()).toBe(5);

    bow.takeDamage(150);
    expect(bow.durability).toBe(0);
    expect(bow.getDamage()).toBe(0);
  });

  test('weapon subclasses properties', () => {
    expect(new Sword()).toMatchObject({
      name: 'Меч',
      attack: 25,
      durability: 500,
      range: 1,
    });

    expect(new Knife()).toMatchObject({
      name: 'Нож',
      attack: 5,
      durability: 300,
      range: 1,
    });

    expect(new Staff()).toMatchObject({
      name: 'Посох',
      attack: 8,
      durability: 300,
      range: 2,
    });

    expect(new LongBow()).toMatchObject({
      name: 'Длинный лук',
      attack: 15,
      durability: 200,
      range: 4,
    });

    expect(new Axe()).toMatchObject({
      name: 'Секира',
      attack: 27,
      durability: 800,
      range: 1,
    });

    expect(new StormStaff()).toMatchObject({
      name: 'Посох Бури',
      attack: 10,
      durability: 300,
      range: 3,
    });
  });
});

describe('Player', () => {
  test('basic properties and getLuck', () => {
    mockRandom(0.5);

    const player = new Player(10, 'Бэтмен');

    expect(player.life).toBe(100);
    expect(player.magic).toBe(20);
    expect(player.speed).toBe(1);
    expect(player.attack).toBe(10);
    expect(player.agility).toBe(5);
    expect(player.luck).toBe(10);
    expect(player.description).toBe('Игрок');
    expect(player.weapon).toBeInstanceOf(Arm);
    expect(player.position).toBe(10);
    expect(player.name).toBe('Бэтмен');

    expect(player.getLuck()).toBeCloseTo(0.6);
  });

  test('getDamage and takeDamage', () => {
    mockRandom(0.5);

    const player = new Player(10, 'Человек паук');

    expect(player.getDamage(1)).toBeCloseTo(6.6);
    expect(player.getDamage(2)).toBe(0);

    player.takeDamage(10);
    expect(player.life).toBe(90);

    player.takeDamage(80);
    expect(player.life).toBe(10);

    player.takeDamage(90);
    expect(player.life).toBe(0);
    expect(player.isDead()).toBe(true);
  });

  test('movement', () => {
    const player = new Warrior(6, 'Алёша Попович');

    player.moveLeft(5);
    expect(player.position).toBe(4);

    player.moveRight(2);
    expect(player.position).toBe(6);

    player.moveRight(1);
    expect(player.position).toBe(7);

    player.move(-5);
    expect(player.position).toBe(5);
  });

  test('isAttackBlocked', () => {
    const player = new Warrior(6, 'Алёша Попович');

    mockRandom(0.1);
    expect(player.isAttackBlocked()).toBe(false);

    jest.restoreAllMocks();
    mockRandom(0.85);
    expect(player.isAttackBlocked()).toBe(true);
  });

  test('dodged for Archer', () => {
    const archer = new Archer(0, 'Леголас');

    mockRandom(0.78);
    expect(archer.getLuck()).toBeCloseTo(0.88);
    expect(archer.isAttackBlocked()).toBe(false);
    expect(archer.dodged()).toBe(true);
  });

  test('takeAttack: block', () => {
    mockRandom(0.9);

    const warrior = new Warrior(0, 'Воин');
    const durabilityBefore = warrior.weapon.durability;

    warrior.takeAttack(10);

    expect(warrior.life).toBe(120);
    expect(warrior.weapon.durability).toBe(durabilityBefore - 10);
  });

  test('takeAttack: dodge', () => {
    mockRandom(0.78);

    const archer = new Archer(0, 'Лучник');
    archer.takeAttack(10);

    expect(archer.life).toBe(80);
  });

  test('checkWeapon switches Sword -> Knife -> Arm', () => {
    const warrior = new Warrior(0, 'Воин');

    expect(warrior.weapon).toBeInstanceOf(Sword);

    warrior.weapon.durability = 0;
    warrior.checkWeapon();
    expect(warrior.weapon).toBeInstanceOf(Knife);

    warrior.weapon.durability = 0;
    warrior.checkWeapon();
    expect(warrior.weapon).toBeInstanceOf(Arm);
  });

  test('tryAttack: range, normal attack and same-position double attack', () => {
    mockRandom(0.5);

    const warrior = new Warrior(0, 'Алёша Попович');
    const archer = new Archer(2, 'Леголас');

    warrior.tryAttack(archer);
    expect(archer.life).toBe(80);

    warrior.moveRight(1);
    warrior.tryAttack(archer);
    expect(archer.life).toBeCloseTo(59);

    warrior.moveRight(1);
    warrior.tryAttack(archer);
    expect(archer.position).toBe(3);
    expect(archer.life).toBeCloseTo(17);
  });

  test('chooseEnemy chooses min life enemy and excludes self', () => {
    const playerOne = new Player(0, 'Первый');
    const playerTwo = new Player(0, 'Второй');
    const playerThree = new Player(0, 'Третий');

    playerOne.life = 100;
    playerTwo.life = 50;
    playerThree.life = 30;

    expect(playerOne.chooseEnemy([playerOne, playerTwo, playerThree])).toBe(playerThree);
    expect(playerOne.chooseEnemy([playerOne])).toBeNull();
  });

  test('moveToEnemy moves toward enemy with speed limit', () => {
    const warrior = new Warrior(0, 'Воин');
    const enemy = new Player(10, 'Враг');

    warrior.moveToEnemy(enemy);
    expect(warrior.position).toBe(2);

    enemy.position = -10;
    warrior.moveToEnemy(enemy);
    expect(warrior.position).toBe(0);
  });

  test('turn chooses enemy, moves and attacks', () => {
    mockRandom(0.5);

    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(2, 'Лучник');

    warrior.turn([warrior, archer]);

    expect(warrior.position).toBe(2);
    expect(archer.position).toBe(3);
    expect(archer.life).toBeCloseTo(38);
    });
});

describe('Player subclasses', () => {
  test('Warrior redirects damage to magic under low life and high luck', () => {
    const warrior = new Warrior(0, 'Алёша Попович');
    warrior.life = 50;
    warrior.magic = 20;

    mockRandom(0.9);
    warrior.takeDamage(5);
    expect(warrior.life).toBe(50);
    expect(warrior.magic).toBe(15);

    jest.restoreAllMocks();
    mockRandom(0.1);
    warrior.takeDamage(7);
    expect(warrior.life).toBe(43);
    expect(warrior.magic).toBe(15);
  });

  test('Archer getDamage formula', () => {
    mockRandom(0.5);

    const archer = new Archer(0, 'Лучник');

    expect(archer.getDamage(2)).toBeCloseTo(6);
    expect(archer.getDamage(4)).toBe(0);
  });

  test('Mage takeDamage halves damage while magic > 50%', () => {
    const mage = new Mage(0, 'Гендальф');

    expect(mage.life).toBe(70);
    expect(mage.magic).toBe(100);

    mage.takeDamage(50);
    expect(mage.life).toBe(45);
    expect(mage.magic).toBe(88);

    mage.takeDamage(20);
    expect(mage.life).toBe(35);
    expect(mage.magic).toBe(76);

    mage.takeDamage(10);
    expect(mage.life).toBe(30);
    expect(mage.magic).toBe(64);

    mage.takeDamage(20);
    expect(mage.life).toBe(20);
    expect(mage.magic).toBe(52);

    mage.takeDamage(20);
    expect(mage.life).toBe(10);
    expect(mage.magic).toBe(40);

    mage.takeDamage(10);
    expect(mage.life).toBe(0);
    expect(mage.magic).toBe(40);
  });

  test('Dwarf every sixth hit is halved with luck > 0.5', () => {
    mockRandom(0.5);

    const dwarf = new Dwarf(0, 'Гном');

    for (let i = 0; i < 6; i += 1) {
      dwarf.takeDamage(10);
    }

    expect(dwarf.life).toBe(75);
  });

  test('Demiurge getDamage boosts by 1.5 with magic and luck > 0.6', () => {
    mockRandom(0.6);

    const demiurge = new Demiurge(0, 'Демиург');

    expect(demiurge.getDamage(1)).toBeCloseTo(17.28);

    demiurge.magic = 0;
    expect(demiurge.getDamage(1)).toBeCloseTo(11.52);
  });

  test('improved class properties', () => {
    expect(new Dwarf(0, 'Гном')).toMatchObject({
      life: 130,
      attack: 15,
      luck: 20,
      description: 'Гном',
    });

    expect(new Crossbowman(0, 'Арбалетчик')).toMatchObject({
      life: 85,
      attack: 8,
      agility: 20,
      luck: 15,
      description: 'Арбалетчик',
    });

    expect(new Demiurge(0, 'Демиург')).toMatchObject({
      life: 80,
      magic: 120,
      attack: 6,
      luck: 12,
      description: 'Демиург',
    });
  });
});

describe('play', () => {
  test('returns winner and handles empty array', () => {
    mockRandom(0.5);

    const playerOne = new Player(0, 'Первый');
    const playerTwo = new Player(0, 'Второй');

    playerOne.life = 1;
    playerTwo.life = 1;

    const winner = play([playerOne, playerTwo]);

    expect(winner).toBe(playerOne);
    expect(playerTwo.isDead()).toBe(true);
    expect(play([])).toBeNull();
  });
});
