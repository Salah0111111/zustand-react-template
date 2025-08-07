import dayjs from "dayjs";
/**
 * @description 生成随机数
 * @param {Number} min 最小值
 * @param {Number} max 最大值
 * @return number
 */
export const randomNum = (min: number, max: number): number => {
	const num = Math.floor(Math.random() * (min - max) + max);
	return num;
};

/**
 * @description 获取token
 * @return string | null
 */
export const getToken = (): string | null => {
	// const token = localStorage.getItem('token')
	const token = sessionStorage.getItem('token')
	if(token){
		return token
	} else {
		return null
	}
};

// 获取用户信息
export const getUserInfo = () => {
    // const cookie = getCookie('user') || sessionStorage.getItem("user")
	const cookie = sessionStorage.getItem("user")
    if(cookie && typeof(cookie) === 'string' ){
        const cookieInfo = JSON.parse(cookie)
        return cookieInfo
    } else {
        return null
    }
}

/**获取当前用户id */
export const getUserID = () => {
    // const cookie = getCookie('user') || sessionStorage.getItem("user")
	const cookie = sessionStorage.getItem("user")
    if(cookie && typeof(cookie) === 'string' ){
        const cookieInfo = JSON.parse(cookie)
        return cookieInfo.id
    } else {
        return null
    }
}

/**
 * @description 高亮用户选择的内容
 * @param event
 */
export function selectAll(event: FocusEvent): void {
	const target = event.target as HTMLInputElement;
	target.select();
}

/**
 * @description 验证邮箱账户
 * @param {String} mail 邮箱账号
 * @return boolean
 */
// 验证邮箱账户
export function validEmail(mail:string):boolean{
	const emailReg = /^\w+@[a-z0-9]+(\.[a-z]+){1,3}$/
	return emailReg.test(mail)
}

/**
 * @description 验证手机账户
 * @param {String} phone 手机号码
 * @return boolean
 */

export function validPhoneNumber(phone:string):boolean{
	const regs = /^1(3[0-9]|4[01456879]|5[0-35-9]|6[2567]|7[0-8]|8[0-9]|9[0-35-9])\d{8}$/;
	return regs.test(phone)
}

// 修改虚位信息
export function padTwoDigits(number: any) {
	return number < 10 ? '0' + number : number;
}

// 时间格式化信息
export function formatTime(timeStr: string) {
	const regex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
	if (!regex.test(timeStr)) {
		return timeStr; // 返回原始字符串
	}

	let currentTime = new Date();
	let targetTime = new Date(timeStr as string);

	// 确保 currentTime 大于等于 targetTime
	if (currentTime < targetTime) {
		[currentTime, targetTime] = [targetTime, currentTime];
	}

	const timeDifference = currentTime.getTime() - targetTime.getTime();
	const secondsDifference = Math.floor(timeDifference / 1000);
	const minutesDifference = Math.floor(secondsDifference / 60);
	const hoursDifference = Math.floor(minutesDifference / 60);
	const daysDifference = Math.floor(hoursDifference / 24);

	if (daysDifference === 0) {
		if (hoursDifference === 0) {
			if (minutesDifference < 1) {
				return "刚刚";
			} else {
				return `${minutesDifference}分钟前`;
			}
		} else {
			return `${hoursDifference}小时前`;
		}
	} else if (daysDifference === 1) {
		const hours = padTwoDigits(targetTime.getHours());
		const minutes = padTwoDigits(targetTime.getMinutes());
		return `昨天 ${hours}:${minutes}`;
	} else if (daysDifference <= 5) {
		return `${daysDifference}天前`;
	} else {
		const yearDiff = currentTime.getFullYear() - targetTime.getFullYear();
		const monthDiff = currentTime.getMonth() - targetTime.getMonth();
		const dayDiff = currentTime.getDate() - targetTime.getDate();

		if (yearDiff === 0) {
			if (monthDiff === 0) {
				return `${padTwoDigits(targetTime.getMonth() + 1)}-${padTwoDigits(targetTime.getDate())}`;
			} else {
				return `${padTwoDigits(targetTime.getMonth() + 1)}-${padTwoDigits(targetTime.getDate())}`;
			}
		} else {
			return `${targetTime.getFullYear()}-${padTwoDigits(targetTime.getMonth() + 1)}-${padTwoDigits(targetTime.getDate())}`;
		}
	}
}

// 获取当前时间戳
export function getCurrentTimestampString(): string {
    const currentDate = new Date();

    // 获取年、月、日、时、分、秒
    const year = currentDate.getFullYear();
    const month = padZero(currentDate.getMonth() + 1); // 月份是从0开始的，所以要加1
    const day = padZero(currentDate.getDate());
    const hours = padZero(currentDate.getHours());
    const minutes = padZero(currentDate.getMinutes());
    const seconds = padZero(currentDate.getSeconds());

    // 构建时间戳字符串，按照指定的格式拼接
    const timestampString = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    return timestampString;
}

// 辅助函数：确保数字两位数显示，不足补0 补充虚位
export function padZero(num: number): string {
    return num < 10 ? `0${num}` : `${num}`;
}

// 获取屏幕宽度
function getScreenWidth(): number {
    return window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
}

// 判断设备类型：移动端（手机、平板）或电脑
export function isMobileDevice(): boolean {
    const screenWidth = getScreenWidth();
    // 假设屏幕宽度小于等于 768px 则判断为移动设备（可以根据实际情况调整阈值）
    return screenWidth <= 768;
}

// h5获取顶部安全距离
export function getSafeAreaTop(): number {
	const safeAreaTop = window.visualViewport ? window.visualViewport.offsetTop : 0;
	return safeAreaTop;
}

// 防抖
export function debounce(func: Function, delay: number) {
	let timer: any
	return function () {
		clearTimeout(timer)
		timer = setTimeout(() => {
			func()
		}, delay)
	}
}

// 判断是否为十六进制颜色代码
export function isHexColorCode(colorHexstring:string) {
    // 十六进制颜色代码的正则表达式
    const hexColorRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

    return hexColorRegex.test(colorHexstring);
}


/**
 * @description blob 对象转化成File文件对象
 * @param { String } blobUrl blob流地址
 * @param { String } fileName 文件名
 */
export async function blobUrlToFile(blobUrl: string, fileName: string): Promise<File> {
	const response = await fetch(blobUrl)
	const blob = await response.blob()

	const file = new File([blob], fileName, {
		type: blob.type,
		lastModified: Date.now(), // 你可以自定义时间
	})

	return file
}

/**
 * @description 计算入住天数
 * @param {string} startTimestamp
 * @param {string} endTimestamp
 * @returns number
 */
export const calculateNights = (startTimestamp: string, endTimestamp: string) => {
	const startDate = dayjs(startTimestamp);
	const endDate = dayjs(endTimestamp);
	return endDate.diff(startDate, 'day');
};