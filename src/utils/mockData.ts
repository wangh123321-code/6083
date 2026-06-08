import type { User, Post, RunningData, Comment } from '../types';

const userNames = [
  '老王', '小李', '跑神阿飞', '马拉松达人', '晨跑者', '追风少年',
  '跑步的鱼', '风一样的男子', '卡路里杀手', '坚持就是胜利',
  '跑者无疆', '快乐奔跑', '健康快乐', '每天10公里', '半马选手',
  '全马追梦人', '慢跑爱好者', '越野跑者', '跑道常客', '运动达人'
];

const contents = [
  '今天晨跑10公里完成！配速又提升了，继续加油！💪',
  '打卡打卡，今天状态不错，跑了个半马🏃',
  '雨后跑步，空气清新，心情舒畅~',
  '第100天连续跑步，坚持就是胜利！',
  '今天速度训练，间歇跑真的太累了但效果好！',
  '周末LSD完成，30公里打卡！',
  '新PB！5公里跑进20分钟了！🎉',
  '恢复跑，轻松慢跑6公里',
  '今天跑了个新路线，风景太美了',
  '心率控制得不错，有氧跑效果好',
  '完赛奖牌到手！这次赛事成绩很满意🏅',
  '跑步机上也不能停，雨天室内跑10公里',
  '跑团约跑，大家一起跑太有动力了！',
  '晨跑打卡，开启元气满满的一天☀️',
  '夜跑也很舒服，城市夜景很美'
];

const comments = [
  '太厉害了！向你学习！',
  '配速真稳，大神！',
  '我也想跑这么远',
  '坚持就是胜利！',
  '跑量惊人啊！',
  '心率控制得真好',
  '风景太美了！',
  '恭喜PB！🎉',
  '一起加油！',
  '这配速我只能仰望',
  '每天都看你打卡，太自律了',
  '跑步轨迹图很漂亮',
  '完赛奖牌太酷了！',
  '我也想去参加这个赛事',
  '继续保持，你是最棒的！'
];

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function formatPace(minutesPerKm: number): string {
  const mins = Math.floor(minutesPerKm);
  const secs = Math.round((minutesPerKm - mins) * 60);
  return `${mins}'${secs.toString().padStart(2, '0')}"`;
}

function generateAvatar(seed: string): string {
  const colors = ['FF6B6B', '4ECDC4', '45B7D1', '96CEB4', 'FFEAA7', 'DDA0DD', '98D8C8', 'F7DC6F'];
  const color = colors[seed.charCodeAt(0) % colors.length];
  const bgColors = ['2C3E50', '34495E', '1ABC9C', '3498DB', '9B59B6', 'E74C3C'];
  const bg = bgColors[seed.charCodeAt(1) % bgColors.length];
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(seed)}&background=${bg}&color=${color}&size=128`;
}

export function generateUser(name?: string): User {
  const userName = name || randomItem(userNames);
  return {
    id: generateId(),
    name: userName,
    avatar: generateAvatar(userName),
    totalDistance: Math.floor(randomInRange(100, 5000)),
    totalRuns: Math.floor(randomInRange(10, 500)),
    level: Math.floor(randomInRange(1, 20))
  };
}

export function generateRunningData(): RunningData {
  const distance = randomInRange(3, 42.195);
  const avgPace = randomInRange(4, 8);
  const duration = distance * avgPace * 60;

  return {
    distance: Math.round(distance * 100) / 100,
    duration: Math.round(duration),
    pace: formatPace(avgPace),
    avgPace: Math.round(avgPace * 100) / 100,
    avgHeartRate: Math.floor(randomInRange(120, 170)),
    maxHeartRate: Math.floor(randomInRange(150, 190)),
    calories: Math.floor(distance * 60 + randomInRange(0, 100)),
    elevation: Math.floor(randomInRange(0, 300))
  };
}

export function generateImages(): string[] {
  const imagePrompts = [
    'running%20trail%20in%20park%20with%20trees',
    'marathon%20finish%20line%20with%20medal',
    'morning%20run%20sunrise%20city%20street',
    'running%20shoes%20on%20track',
    'trail%20running%20mountain%20path',
    'sports%20watch%20showing%20running%20data',
    'group%20of%20runners%20exercising%20together',
    'running%20app%20screenshot%20GPS%20map'
  ];

  const count = Math.random() > 0.6 ? Math.floor(randomInRange(1, 4)) : 0;
  const images: string[] = [];

  for (let i = 0; i < count; i++) {
    const prompt = randomItem(imagePrompts);
    images.push(
      `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${prompt}&image_size=square`
    );
  }

  return images;
}

export function generatePost(hoursAgo: number = 0): Post {
  const user = generateUser();
  const runningData = generateRunningData();
  const commentCount = Math.floor(randomInRange(0, 15));
  const postComments: Comment[] = [];

  for (let i = 0; i < commentCount; i++) {
    const commentUser = generateUser();
    postComments.push({
      id: generateId(),
      postId: '',
      userId: commentUser.id,
      userName: commentUser.name,
      userAvatar: commentUser.avatar,
      content: randomItem(comments),
      createdAt: Date.now() - hoursAgo * 3600000 - Math.floor(randomInRange(0, 3600000))
    });
  }

  const post: Post = {
    id: generateId(),
    userId: user.id,
    userName: user.name,
    userAvatar: user.avatar,
    content: randomItem(contents),
    images: generateImages(),
    runningData,
    likes: Math.floor(randomInRange(0, 200)),
    likedByMe: Math.random() > 0.7,
    flowers: Math.floor(randomInRange(0, 50)),
    floweredByMe: Math.random() > 0.85,
    comments: postComments,
    commentsCount: commentCount,
    createdAt: Date.now() - hoursAgo * 3600000
  };

  postComments.forEach((c) => (c.postId = post.id));

  return post;
}

export function generatePosts(count: number): Post[] {
  const posts: Post[] = [];
  for (let i = 0; i < count; i++) {
    posts.push(generatePost(i * 0.5 + Math.random()));
  }
  return posts;
}

export function generateRandomPost(): Post {
  return generatePost(0);
}
