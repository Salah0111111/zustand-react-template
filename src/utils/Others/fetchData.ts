export const fetchData = async (
    fetchFunction: Promise<any>,
    onCallback: (data: any, isSuccess: boolean, code?: number) => void,
    _isShow: boolean = true
) => {
    try {
        const { data } = await fetchFunction;
        const { code } = data;

        if (code === 200) return onCallback(data.data, true);

        // const mes = data.message;
        onCallback(null, false, code);
        // if (isShow && !whiteList.includes(code)) isMobileDevice() ? showToast(mes) : messageOnce.error(mes);
        // if (code === 401) {
        //     eventEmitter.emit("unauthorized");
        //     return;
        // }
    } catch (err: any) {
        const code = err.response?.status || 500;
        onCallback(err.data && err.data.data ? err.data.data : err.data ? err.data : err , false, code);

        // if (isShow && !whiteList.includes(code)) {
        //     const message = err.response?.data?.message || "请求失败，请稍后重试";
        //     isMobileDevice() ? showToast(message) : messageOnce.error(message);
        // }
    }
};

