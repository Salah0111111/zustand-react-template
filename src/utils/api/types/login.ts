// 参数接口
export interface LoginParams {
    /*微信登录临时凭证code（仅微信登录需要） */
    code?: string;

    /*邮箱/手机号 */
    phoneNumber?: string;

    /*密码 密码登录必传 */
    pwd?: string;

    /*类型 0为短信登录，1为密码登录,2为微信登录 */
    type?: number;

    /*验证码 短信登录必传 */
    verificationCode?: string;

    /** 游客绑定id */
    adminId?:string;

    /** 绑定的客服ID */
    bindCustomerServiceId?: string;
}

// 弹窗注册接口
export interface PopUpRegisterParams {
    /*用户id， */
    adminId: string;
  
    /*联系邮箱 */
    email?: string;
  
    /*密码 */
    password?: string;
  
    /*手机号 */
    phone?: string;
  
    /*随机码 */
    randNumber?: string;
  
    /*密码确认 */
    rePassword?: string;
  
    /*短信验证码 */
    verifyCode?: number;
  }