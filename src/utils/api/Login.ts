import { get , post } from '@/utils/Others/http';
import type { LoginParams } from './types/login';

/* 例子  */

export default class Login {
    /**
   * 账号登录
   * @param {String} code 微信登录临时凭证code（仅微信登录需要）
   * @param {String} phoneNumber 邮箱/手机号
   * @param {String} pwd 密码 密码登录必传
   * @param {String} verificationCode 验证码 短信登录必传
   * @param {Number} type 类型 0为短信登录，1为密码登录,2为微信登录 3游客登录
   * @returns
   */
    static async userLogin(data:LoginParams) {
        return post('/login',data);
    }

    /**
   * 获取code
   * @returns
   */
    static async getAdminCode() {
        return get('/login');
    }

    /**
   * 注册账号
   * @param {String | undefined } adminId 绑定id
   * @param {String} randNumber 短信验证码
   * @param {String} rePassword 密码确认
   * @param {String} phone 手机号
   * @param {String} password 密码
   * @param {String} email 邮箱
   * @returns
   */
    static async userRegister(
        email:string,
        password:string,
        phone:string,
        rePassword:string,
        randNumber:string,
        adminId:string | undefined,
    ) {
        return post('/admin/register',{
            email,
            password,
            phone,
            rePassword,
            randNumber,
            adminId
        });
    }

    /**
   * 弹窗注册账号
   * @param {String} email 邮箱
   * @param {String} password 密码
   * @param {String} phone 手机号
   * @param {String} rePassword 密码确认
   * @param {String} verifyCode 短信验证码
   * @param {String | undefined } adminId 绑定id
   * @returns
   */
    static async userPopupRegister(
        email:string,
        password:string,
        phone:string,
        rePassword:string,
        verifyCode:string,
        adminId:string | undefined,
    ) {
        return post('/admin/pop-up/register',{
            email,
            password,
            phone,
            rePassword,
            verifyCode,
            adminId
        });
    }

    /**
   * 弹窗重置密码
   * @param {String} password 密码
   * @param {String} rePassword 密码确认
   * @param {String} phone 手机号
   * @param {String} verifyCode 短信验证码
   * @returns
   */
    static async userPopupResetPwd(
        password:string,
        phone:string,
        rePassword:string,
        verifyCode:string
    ) {
        return post('/admin/pop-up/resetPassword',{
            password,
            phone,
            rePassword,
            verifyCode
        });
    }

    /**
   * 重置密码
   * @param {String} randomNumber 随机码
   * @param {String} rePassword 密码确认
   * @param {String} phone 手机号
   * @param {String} password 密码
   * @returns
   */
    static async userResetPwd(
        password:string,
        phone:string,
        rePassword:string,
        randomNumber:string
    ) {
        return post('/admin/resetPassword',{
            password,
            phone,
            rePassword,
            randomNumber
        });
    }

    /**
   * 校验验证码
   * @param {String} phone 手机号
   * @param {String} verificationCode 验证码
   * @param {Number} type 重置密码为0 其他为1
   * @returns
   */
    static async verifyCode(
            phone:string,
            verificationCode:string,
            type:number
        ) {
        return post(`/admin/verifyCode`,{
            phone,
            verificationCode,
            type
        });
    }

    /**
   * 生成测试验证码
   * @param {String} phone 手机号
   * @returns
   */
    static async getTestPhoneCode(email:string) {
        return get(`/login/generatorVerifyCode/${email}`);
    }

    /**
   * 发送验证码
   * @param {String} phone 手机号
   * @param {Number} type 0为登录使用 1为其他 默认为1
   * @returns
   */
    static async getVerifyCode(phone:string,type:number) {
        return post(`/admin/getVerifyCode`,{
            phone,
            type
        });
    }

    /**
   * 退出登录
   * @returns
   */
    static async userLogout() {
        return get(`/login/logout`);
    }

    /**
   * 获取注册身份
   * @returns
   */
    static async getRegisterInfo() {
        return get(`/admin/getRegister`);
    }

}

