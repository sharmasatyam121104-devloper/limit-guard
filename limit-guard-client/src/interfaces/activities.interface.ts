export interface ActivityLogDataItem {
  _id: string;
  type: string;
  message: string;
  status: 'success' | 'failed';
  createdAt: number | string;
}

// Agar log items ki array milti hai:
export interface ActivityLogDataInterface {
  logs: ActivityLogDataItem[];
}