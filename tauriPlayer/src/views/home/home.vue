<script setup lang="ts">
import {
    ChevronRight, ChevronLeft, SquarePlay, Play, ChevronLast, ChevronFirst, Pause, RefreshCw,
    VolumeOff,
    Volume2,
    FolderClosed
} from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { Button } from "@/components/ui/button";
import { Slider } from '@/components/ui/slider'
import {
    Menubar,
    MenubarContent,
    MenubarItem,
    MenubarMenu,
    MenubarTrigger,
} from '@/components/ui/menubar'
import { formatLongDuration, selectLocalFilePath } from "@/utils/util";
import useLibmpv from "@/hooks/useLibmpv";
import { useFileHistory } from "@/store/useFileHistory";
import { storeToRefs } from "pinia";

const fileStore = useFileHistory()
const { fileList } = storeToRefs(fileStore)


const isFold = ref(true);







const videoVolume = ref<number>(50)

const platTimeLabel = computed(() => {
    return formatLongDuration(playTimePos.value)
})

const { loadfile, VideoPlay, VideoPause, VideoRestart, VideoJump,
    videoDuration,
    playProgress, playTimePos, isPlaying, playSpeed, currentFile,
    setPlaySpeed, setVolume
} = useLibmpv()

const videoDurationLabel = ref<string>('00:00')

watch(() => videoDuration.value, (newVal: any) => {
    videoDurationLabel.value = formatLongDuration(newVal)
})


const loadFile = async (filePath: string) => {
    await loadfile(filePath)

    // 存储历史
    if (currentFile.value) {
        // 确保 fileList.value 是一个数组，防止持久化数据异常
        if (!Array.isArray(fileList.value)) {
            fileList.value = [];
        }
        if (!fileList.value.includes(currentFile.value)) {
            fileList.value.push(currentFile.value)
        }

    }
}

const openVideoFilePath = async () => {
    const filePath = await selectLocalFilePath();
    if (!filePath) {
        return
    }

    await loadFile(filePath)
}



const handleModelValue = async (val: any) => {

    const progress = val[0]

    if (progress == playProgress.value)
        return
    await VideoJump(progress)
    console.log('model value:', val);

}

const handleModelVolume = async (val: any) => {
    const volume = val[0]
    await setVolume(volume)
    videoVolume.value = volume
}

//
const handlePlaySpeed = async (val: number) => {

    await setPlaySpeed(val)
}


const handleToggleFile = async (filePath: string) => {
    await loadFile(filePath)
}


const handleNextFile = async () => {
    if (!fileList.value?.length)
        return

    if (!currentFile.value)
        return

    const index = fileList.value.indexOf(currentFile.value)

    if (index == fileList.value.length - 1)
        return
    await loadFile(fileList.value[index + 1])
}

const handleLastFile = async () => {
    if (!fileList.value?.length)
        return

    if (!currentFile.value)
        return

    const index = fileList.value.indexOf(currentFile.value)

    if (index == 0)
        return
    await loadFile(fileList.value[index - 1])
}

</script>


<template>
    <div :class="{
        'size-full h-screen flex flex-col': true,
        'bg-black': currentFile == null,
        'bg-transparent': isPlaying,
    }">
        <div class="flex flex-1 text-white relative">
            <div class="relative flex-1">
                <div v-if="currentFile == null"
                    class="flex flex-col items-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <SquarePlay class="size-12" />

                    <Button @click="openVideoFilePath" variant="secondary" class="mt-8 h-5 text-[8px] rounded-none">
                        打开文件
                    </Button>

                </div>
                <div class="flex items-center justify-center absolute top-1/2 right-0 -translate-y-1/2 hover:bg-[#273346]  w-4 h-16 bg-[#1e293b] trapezium"
                    @click="isFold = !isFold">
                    <ChevronLeft class="w-3 h-3" v-if="isFold" />
                    <ChevronRight class="w-3 h-3" v-else />

                </div>
            </div>
            <div :class="{
                'border-l border-l-gray-400 w-[20%] bg-[#273346]': true,
                'hidden': isFold,
            }">
                列表
                <div v-for="(item, key) in fileList" :key="key" :class="{
                    'p-2 hover:bg-[#1e293b] cursor-pointer': true,
                    'text-[#fb7299]': item == currentFile,
                }" @dblclick="handleToggleFile(item)">
                    {{ item.split('\\').pop() }}
                    <p class="text-xs text-gray-400">{{ item }}</p>
                </div>
            </div>
        </div>


        <div class="h-20 bg-[#1e293b5a] text-white relative">
            <div class="p-3 pt-0">
                <Slider @update:model-value="handleModelValue" :default-value="[0]" :model-value="[playProgress]"
                    :max="100" :step="1" class="w-full" style=" --primary: #fb7299;" />
            </div>

            <div class="w-full flex items-center justify-around mt-2  z-10">
                <div class="flex items-center gap-2">
                    <Button variant="ghost" size="icon" @click="openVideoFilePath">
                        <FolderClosed class="size-5" />
                    </Button>
                    <Button variant="ghost" @click="VideoRestart" size="icon">
                        <RefreshCw class="size-5" />
                    </Button>

                    <label for="">{{ platTimeLabel }}</label>
                    /
                    <label for="">{{ videoDurationLabel }}</label>
                </div>

                <div class="text-white flex items-center gap-2">
                    <Button variant="ghost" size="icon" @click="handleLastFile">
                        <ChevronFirst class="size-5" />
                    </Button>
                    <Button v-if="isPlaying" size="icon" variant="ghost" @click="VideoPause">
                        <Pause class="size-8" />
                    </Button>
                    <Button v-else size="icon" variant="ghost" @click="VideoPlay">
                        <Play class="size-8" />
                    </Button>
                    <Button variant="ghost" size="icon" @click="handleNextFile">
                        <ChevronLast class="size-5" />
                    </Button>
                </div>

                <div class="flex items-center gap-8">
                    <!-- 播放速度和音量调节 -->
                    <Menubar class="bg-transparent border-none">
                        <MenubarMenu class="">
                            <MenubarTrigger class="border-none">{{ playSpeed }}x</MenubarTrigger>
                            <MenubarContent>
                                <MenubarItem @click="handlePlaySpeed(0.5)">
                                    0.5
                                </MenubarItem>
                                <MenubarItem @click="handlePlaySpeed(0.75)">
                                    0.75
                                </MenubarItem>
                                <MenubarItem @click="handlePlaySpeed(1.0)">
                                    1.0
                                </MenubarItem>
                                <MenubarItem @click="handlePlaySpeed(1.25)">
                                    1.25
                                </MenubarItem>
                                <MenubarItem @click="handlePlaySpeed(1.5)">
                                    1.5
                                </MenubarItem>
                                <MenubarItem @click="handlePlaySpeed(1.75)">
                                    1.75
                                </MenubarItem>
                                <MenubarItem @click="handlePlaySpeed(2.0)">
                                    2.0
                                </MenubarItem>
                            </MenubarContent>
                        </MenubarMenu>
                    </Menubar>

                    <div class="flex items-center gap-4">
                        <VolumeOff v-if="videoVolume == 0" />
                        <Volume2 v-else />
                        <Slider @update:model-value="handleModelVolume" :default-value="[50]"
                            :model-value="[videoVolume]" :max="100" :step="1" class="w-24"
                            style=" --primary: #fb7299;" />
                    </div>
                </div>
            </div>
        </div>

    </div>
</template>



<style scoped>
.trapezium {
    clip-path: polygon(0 20%, 100% 0, 100% 100%, 0 80%);
}
</style>
