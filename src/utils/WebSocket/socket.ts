// import { webSocketList } from "@/config/webSocket";
// import domMessage from "@/utils/Others/messageOnce";
// const messageOnce = new domMessage();

class WebSocketClass {
    ws: any; //socket对象
    wsUrl: string; //地址
    lockReconnect: boolean; //是否为正常关闭
    reconnectCount: number;//重连计时器
    initReconnectCount: number;//重连计时器初始值
    heartbeatFeedback: boolean;//心跳反馈
    heartbeatCount: number;//心跳重连计时器
    initHeartbeatCount: number;//心跳重连计时器初始值
    heartCheckTime: number;//心跳时间
    heartbeatPingInterval: any;//ping延时器
    heartbeatPongInterval: any;//pong延时器
    callbackList: any[]; //信息接收列表
    socketFeedback: any;//反馈监听器
    constructor(url: string, socketFeedback?: any, reconnectCount?: number, heartbeatCount?: number, heartCheckTime?: number) {
        this.ws = null;
        this.wsUrl = url;
        this.lockReconnect = false;
        this.reconnectCount = reconnectCount ? reconnectCount : 20
        this.initReconnectCount = reconnectCount ? reconnectCount : 20
        this.heartbeatFeedback = false;
        this.heartbeatCount = heartbeatCount ? heartbeatCount : 10;
        this.initHeartbeatCount = heartbeatCount ? heartbeatCount : 10;
        this.heartCheckTime = heartCheckTime ? heartCheckTime : 5000;
        this.heartbeatPingInterval = null;
        this.heartbeatPongInterval = null;
        this.callbackList = [];
        this.socketFeedback = socketFeedback ? socketFeedback : null;
    }

    // 初始化类
    initWebSocketClass(url: string, reconnectCount?: number, heartbeatCount?: number, heartCheckTime?: number) {
        this.ws = null;
        this.wsUrl = url;
        this.lockReconnect = false;
        this.reconnectCount = reconnectCount ? reconnectCount : 20
        this.initReconnectCount = reconnectCount ? reconnectCount : 20
        this.heartbeatFeedback = false;
        this.heartbeatCount = heartbeatCount ? heartbeatCount : 5;
        this.initHeartbeatCount = heartbeatCount ? heartbeatCount : 5;
        this.heartCheckTime = heartCheckTime ? heartCheckTime : 5000;
        this.clearAllTimeout();
        this.callbackList = [];
    }

    // 初始化
    socketInit(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (this.ws && this.ws.readyState === 1) {
                // 如果连接已经打开，则立即 resolve
                resolve();
            } else {
                // 判断当前环境
                const isProduction = import.meta.env.MODE === 'production'; // Vite 项目

                // 定义地址
                let url = this.wsUrl;
                // 连接 socket
                this.ws = new WebSocket(url);
                // 连接成功的回调
                this.ws.onopen = (e: Event) => {
                    if (isProduction) {
                        console.log('连接成功回调 --- > ', e);
                    }                    this.socketOpen(e);
                    resolve(); // 成功时 resolve
                };
                // 收到信息的回调
                this.ws.onmessage = (e: MessageEvent) => {
                    // console.log('接收消息回调 --- > ',e)
                    this.socketMessage(e);
                };
                // 出现错误的回调
                this.ws.onerror = (e: Event) => {
                    if (isProduction) {
                        console.log('连接出错回调 --- > ', e);
                    }
                    this.socketError(e);
                    reject(e); // 连接失败时 reject
                };
                // 关闭连接的回调
                this.ws.onclose = (e: CloseEvent) => {
                    if (isProduction) {
                        console.log('连接关闭回调 --- > ', e.code);
                    }                    this.socketClose(e);
                    reject(e); // 关闭时也 reject
                };
            }
        });
    }
    // socketInit() {
    //     if (this.ws && this.ws.readyState === 1) {
    //         return
    //     } else {
    //         // 定义地址
    //         let url = this.wsUrl
    //         // 连接socket
    //         this.ws = new WebSocket(url)
    //         // 连接成功的回调
    //         this.ws.onopen = (e: Event) => {
    //             this.socketOpen(e)
    //         }
    //         // 收到信息的回调
    //         this.ws.onmessage = (e: Event) => {
    //             this.socketMessage(e)
    //         }
    //         // 出现错误的回调
    //         this.ws.onerror = (e: Event) => {
    //             this.socketError(e)
    //         }
    //         // 关闭连接的回调
    //         this.ws.onclose = (e: Event) => {
    //             this.socketClose(e)
    //         }
    //     }
    // }

    // socket连接打开的回调函数
    socketOpen(_e: any) {
        if (this.reconnectCount !== this.initReconnectCount) {
            this.triggerSocketFeedback({ code: 2001, message: '重连成功' })
        }
        // 连接成功初始化重连计时器
        this.reconnectCount = this.initReconnectCount
        // 开启心跳机制
        this.heartCheck()
    }

    // socket监听到消息的回调函数
    socketMessage(e: any) {
        try {
            // 检查消息是否是 JSON 格式
            if (this.isValidJSON(e.data)) {
                // 将接收到的字符串转成对象的形式
                let msg = JSON.parse(e.data);
                // 对返回的心跳做处理
                if (msg.msgType === 8) {
                    if (this.heartbeatCount !== this.initHeartbeatCount) {
                        this.triggerSocketFeedback({ code: 2002, message: '心跳接收回到正轨' });
                    }

                    // 接收到反馈修改反馈状态
                    this.heartbeatFeedback = true;
                    // 接收到心跳将计时器设置为初始值
                    this.heartbeatCount = this.initHeartbeatCount;
                    // 重启心跳
                    this.heartCheck();
                }

                // 按照类型分发信息
                for (var i = 0; i < this.callbackList.length; i++) {
                    this.callbackList[i].fun(msg);
                }
            } else {
                return console.warn('非JSON格式消息:', e.data);
            }
        } catch (error) {
            console.log('解析出错error', error);
        }
    }

    // 辅助函数：判断字符串是否是合法的 JSON 格式
    isValidJSON(str: string) {
        if (typeof str !== "string") return false;
        try {
            const result = JSON.parse(str);
            return (typeof result === "object" && result !== null);
        } catch (e) {
            return false;
        }
    }


    // socket连接异常的回调函数
    socketError(e: any) {
        console.log('socket连接异常 => ', e)
    }

    // socket连接断开的回调函数
    socketClose(e: any) {
        console.log('socket连接关闭 => ', e)
        //启用重连机制
        this.reconnect(e.code)
    }

    // 重连机制
    reconnect(_code?: any) {
        // 如果为主动关闭则初始化class
        if (this.lockReconnect) {
            this.initWebSocketClass(this.wsUrl, this.reconnectCount, this.heartbeatCount, this.heartCheckTime)
        } else {
            // 否则重连
            this.reconnectCount--
            // message.info(`正在重连中 (${this.initReconnectCount - this.reconnectCount}/${this.initReconnectCount})`);
            this.triggerSocketFeedback({ code: 1003, message: `重连中(${this.initReconnectCount - this.reconnectCount}/${this.initReconnectCount})`, })
            if (this.reconnectCount <= 0) {
                // 重连次数过多
                this.heartbeatCount = this.initHeartbeatCount
                const isOnline = typeof navigator !== "undefined" && navigator.onLine;
                if (isOnline) {
                    this.triggerSocketFeedback({ code: 1004, message: `重连失败`, })
                    console.error("重连失败，请检查网络或稍后重试");
                } else {
                    this.closeHandler()
                    this.triggerSocketFeedback({ code: 1004, message: `网络连接有误,重连失败`, })
                    console.error("网络连接有误，重连失败");
                }
            } else {
                let t = setTimeout(() => {
                    clearTimeout(t)
                    this.socketInit()
                }, 500)
            }
        }
    }

    // 延时器初始化
    clearAllTimeout() {
        if (this.heartbeatPingInterval) {
            clearTimeout(this.heartbeatPingInterval)
            this.heartbeatPingInterval = null
        }
        if (this.heartbeatPongInterval) {
            clearTimeout(this.heartbeatPongInterval)
            this.heartbeatPongInterval = null
        }
    }

    // 心跳机制
    heartCheck() {
        // 判断连接状态
        if (this.ws && this.ws.readyState === 1) {
            //已连接状态开启心跳
            // 先清理延时器
            this.clearAllTimeout()
            // 开启心跳
            this.heartbeatPingInterval = setTimeout(() => {
                this.heartbeatFeedback = false
                let pingMsg = {
                    "receiverId":null,
                    "message":{
                        "msgType":8,
                        "msg":'PING'
                    }
                }

                // 发送心跳信息ping
                this.sendMsg(pingMsg)

                this.heartbeatPongInterval = setTimeout(() => {
                    // 心跳反馈
                    if (!this.heartbeatFeedback) {
                        // 否则超时
                        this.heartbeatCount--
                        this.triggerSocketFeedback({ code: 1001, message: `心跳超时(${this.initHeartbeatCount - this.heartbeatCount}/${this.initHeartbeatCount})`, })
                        if (this.heartbeatCount <= 0) {
                            console.log('心跳次数过多,重新连接socket')
                            this.heartbeatCount = this.initHeartbeatCount
                            // 关闭socket
                            this.clearAllTimeout()
                            this.ws.close()
                            // 去重连
                            this.socketInit()
                            return
                        } else {
                            // 重启心跳
                            this.heartCheck()
                        }
                    }
                }, this.heartCheckTime)
            }, this.heartCheckTime)
        } else {
            //未连接状态
            // 查看是否为异常关闭
            if (!this.lockReconnect) {
                // 如果是则进行重连
                this.ws = null
                this.clearAllTimeout()
                // 重新连接
                this.socketInit()
            }
        }
    }


    sendMsg(msg:any) {
        // 转为string发送到服务器
        this.ws.send(JSON.stringify(msg))
    }

    // 关闭socket
    closeHandler() {
        // 修改为正常关闭状态
        this.lockReconnect = true
        // 清理延时器
        this.clearAllTimeout()
        this.ws.close()
    }

    // 添加监听信息回调的类型
    setWebSocketCallBack(supportType: number, callback: any) {
        // 检查是否已存在相同 supportType 的回调
        const existingCallback = this.callbackList.find((cb: any) => cb.supportType === supportType);
        if (existingCallback) {
            this.callbackList.forEach((item: any) => {
                // 有则替换掉旧的回调
                if (item.supportType == supportType) {
                    item.fun = callback
                }
            })
            return;
        }
        // 没有查到存在相同的supportType回调就在回调数组添加一份
        this.callbackList.push({
            fun: callback,
            supportType: supportType
        });
    }

    triggerSocketFeedback(data: any) {
        if (this.socketFeedback) {
            this.socketFeedback(data)
        }
    }

}
export default WebSocketClass