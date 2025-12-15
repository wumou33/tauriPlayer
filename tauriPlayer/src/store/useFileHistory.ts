
import { defineStore } from 'pinia'
import { ref } from 'vue'
export const useFileHistory = defineStore('fileHistory', () => {

    const fileList = ref<Array<string>>([])

    return {
        fileList,
    }

},
    {
        persist: true, //开启持久化
    })
