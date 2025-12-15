import {
    MpvObservableProperty,
    MpvConfig,
    init,
    observeProperties,
    command,
    setProperty,
    getProperty,
    destroy,
    listenEvents
    // destroy,
} from 'tauri-plugin-libmpv-api'
import { onMounted, onUnmounted, ref } from 'vue'

// Properties to observe
// Tip: The optional third element, 'none', signals to TypeScript that the property's value may be null 
// (e.g., when a file is not loaded), ensuring type safety in the callback function.
const OBSERVED_PROPERTIES = [
    ['pause', 'flag'],
    ['time-pos', 'double', 'none'],
    ['duration', 'int64', 'none'],
    ['filename', 'string', 'none'],
    ['path', 'string', 'none'],
    ['speed', 'double'],
] as const satisfies MpvObservableProperty[]

// mpv configuration
const mpvConfig: MpvConfig = {
    initialOptions: {
        'vo': 'gpu-next',
        'hwdec': 'auto-safe',
        'keep-open': 'yes',
        'force-window': 'yes',
    },
    observedProperties: OBSERVED_PROPERTIES,
}





export default function useLibmpv() {

    // 播放进度
    const playProgress = ref(0)

    const playTimePos = ref(0)

    const playSpeed = ref('1.0')

    // 是否正在播放
    const isPlaying = ref(false)

    const currentFile = ref<string | null>()

    const videoDuration = ref(0)


    // Initialize mpv
    async function initMpv() {

        try {
            await init(mpvConfig)


            console.log('mpv initialization completed successfully!')
        } catch (error) {
            console.error('mpv initialization failed:', error)
        }
    }
    async function loadfile(params: string) {

        await command('loadfile', [params])
        await setProperty('pause', true)

    }

    /**
     * Set volume
     * @param val volume value, range: 0-100
     */
    async function setVolume(val: number) {
        await setProperty('volume', val)
    }

    /**
     * Get volume
     * @returns volume value, range: 0-100
     */
    async function getVolume() {
        const volume = await getProperty('volume', 'int64')
        return volume
    }


    /**
     * 播放视频
     */
    async function VideoPlay() {
        await setProperty('pause', false);
    }

    /**
     * 暂停视频
     */
    async function VideoPause() {
        await setProperty('pause', true);
    }

    /**
     * 重新播放视频
     */
    async function VideoRestart() {
        await setProperty('time-pos', 0);
        await setProperty('pause', false);
    }

    /**
     * 视频跳转
     * @param val 进度，范围：0-100
     */
    async function VideoJump(val: number) {
        const duration = await getProperty('duration', 'double')
        if (duration) {
            await setProperty('time-pos', (val / 100) * duration)
        }
    }

    /**
     * 获取视频
     * @returns 视频时长，单位：秒
     */
    // async function getVideoDuration() {
    //     const duration = await getProperty('duration', 'int64')
    //     return duration
    // }

    /**
     * 设置播放速度
     * @param val 播放速度，范围：0.5-2.0
     */
    async function setPlaySpeed(val: number) {
        await setProperty('speed', val)
    }



    // Get property
    // const volume = await getProperty('volume', 'int64')
    // console.log('Current volume is:', volume)


    const unlistenProperties = ref<() => void>()

    const unlistenEvents = ref<() => void>()

    onMounted(async () => {
        await initMpv()


        unlistenEvents.value = await listenEvents(
            async ({ event }) => {
                switch (event) {
                    case 'file-loaded':
                        console.log('文件加载完成:')
                        const duration = await getProperty('duration', 'int64')
                        if (duration) {
                            videoDuration.value = duration
                        }
                        break
                }

            })

        unlistenProperties.value = await observeProperties(
            OBSERVED_PROPERTIES,
            async ({ name, data }) => {
                switch (name) {
                    case 'pause':
                        // data type: boolean
                        console.log('是否暂停:', data)
                        isPlaying.value = !data
                        break
                    case 'time-pos':
                        if (data === null) {
                            playProgress.value = 0
                            return
                        }
                        playTimePos.value = data
                        const duration = await getProperty('duration', 'int64')
                        if (duration) {
                            playProgress.value = (data / duration) * 100
                        }
                        break
                    case 'duration':
                        // data type: number | null
                        console.log('视频总时长:', data, '秒')
                        break
                    case 'filename':
                        console.log('当前视频文件:', data)

                        break
                    case 'speed':
                        if (data === null) {
                            playSpeed.value = '1.0'
                            return
                        }
                        if (Number.isInteger(data))
                            playSpeed.value = data.toString() + '.0'
                        else
                            playSpeed.value = data.toString()
                        break
                    case 'path':
                        console.log('当前视频路径:', data)
                        currentFile.value = data
                        break
                }
            })
    })

    // 组件卸载时，清理 mpv 实例
    onUnmounted(async () => {
        unlistenProperties.value?.()
        unlistenEvents.value?.()
        await destroy()
    })

    return {
        initMpv,
        loadfile,
        setVolume,
        getVolume,
        setPlaySpeed,
        VideoPlay,
        VideoPause,
        VideoRestart,
        VideoJump,
        videoDuration,
        isPlaying,
        playProgress,
        playTimePos,
        playSpeed,
        currentFile,

    }

}













