import axios, { type AxiosProgressEvent } from 'axios';
// import eventEmitter from '../EventEmitter/eventEmitter';

// 创建请求实例
const instance = axios.create({
    // 填写后端api服务器的地址
    baseURL: import.meta.env.VITE_BASE_URL,
    // 指定请求超时的毫秒数
    timeout: 90000,
    // 表示跨域请求时是否需要使用凭证
    withCredentials: false,
});

// 前置拦截器（发起请求之前的拦截）
instance.interceptors.request.use(
    (config) => {
        /**
         * 在这里一般会携带前台的参数发送给后台，比如下面这段代码：
         * const token = getToken()
         * if (token) {
         *  config.headers.token = token
         * }
         */
        if (sessionStorage.getItem('token')) {
            config.headers.Authorization = `Bearer ${sessionStorage.getItem('token')}`
        }
        config.headers.device = `Pc`
        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

// 后置拦截器（获取到响应时的拦截）
instance.interceptors.response.use(
    (response) => response,
    (error) => {
        let { response } = error;
        if (response && response.data) {
            const { data } = response;
            const { code } = data;

            if(code === 401) {
                // eventEmitter.emit("unauthorized", { message: "登录超时,请重试!" });
                return
            }
            return Promise.reject({
                message: data.message || '未知错误',
                code,
                data
            });
        }

        return Promise.reject({
            message: '网络错误或服务器未响应',
            code: 500,
            data:response?.data
        });
    }
);


// 导出常用函数

/**
 * @param {string} url
 * @param {object} data
 * @param {object} params
 * @param {object} headers
 * @param {function} onUploadProgress
 */
export function post(
    url: string,
    data = {},
    params = {},
    headers = {},
    onUploadProgress?: (progressEvent: AxiosProgressEvent) => void
) {
    return instance({
        method: 'post',
        url,
        data,
        params,
        headers: {
            'Content-Type': 'application/json', // 默认的 Content-Type
            ...headers // 自定义 headers 覆盖默认的 headers
        },
        onUploadProgress
    });
}

/**
 * @param {string} url
 * @param {object} params
 */
export function get(url: string, params = {}, headers = {}) {
    return instance({
        method: 'get',
        url,
        params,
        headers
    });
}


/**
 * @param {string} url
 * @param {object} data
 * @param {object} params
 */
export function put(url: string, data = {}, params = {}, headers = {}) {
    return instance({
        method: 'put',
        url,
        params,
        data,
        headers
    });
}

/**
 * @param {string} url
 * @param {object} params
 */
export function _delete(url: string, params = {}, headers = {}) {
    return instance({
        method: 'delete',
        url,
        params,
        headers
    });
}

export default instance;