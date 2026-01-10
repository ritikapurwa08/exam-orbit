import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure users file exists
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify({}, null, 2));
}

interface UserData {
  [key: string]: any;
}

interface UsersStore {
  [userId: string]: UserData;
}

export const saveUserData = (userId: string, data: UserData) => {
  const fileContent = fs.readFileSync(USERS_FILE, 'utf-8');
  const users: UsersStore = JSON.parse(fileContent);

  users[userId] = { ...users[userId], ...data, updatedAt: new Date().toISOString() };

  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  return users[userId];
};

export const getUserData = (userId: string) => {
  const fileContent = fs.readFileSync(USERS_FILE, 'utf-8');
  const users: UsersStore = JSON.parse(fileContent);

  return users[userId] || null;
};
