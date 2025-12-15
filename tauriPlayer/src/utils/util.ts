import { open } from '@tauri-apps/plugin-dialog';

/**
 * 选择本地文件路径并返回文件路径
 */
export async function selectLocalFilePath() {
    const filePath = await open({
        title: '选择文件',
        directory: false,
        multiple: false
    });
    if (!filePath) {
        return '';
    }
    return filePath
}

/**
 * 
 * @param seconds 秒数
 * @returns 格式化后的时间字符串，格式为 HH:MM:SS 或 MM:SS
 */
export function formatLongDuration(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    
    if (hours > 0) {
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
    } else {
        return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
    }
}