import { lazy, type ReactNode, Suspense } from "react";
import { Navigate, useRoutes } from "react-router-dom";
import {
    UnorderedListOutlined,
    UserOutlined
} from "@ant-design/icons";

import Loading from "@/component/Loading";
import AuthRouter from "./authRouter";
import { getToken } from '@/utils/Others/utils'

// 懒加载
const Login = lazy(() => import("@/view/Login/index"))
const Home = lazy(() => import("@/view/Home/index"))

//解决白屏现象
const lazyLoad = (children: ReactNode): ReactNode => {
    return <Suspense fallback={<Loading></Loading>}> {children} </Suspense>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const routes: any[] = [
    {
        path: "/",
        key: "/",
        element: <Navigate to={ getToken() ? "/home" : "/login"} />,
    },
    {
        path: "/login",
        key: "/login",
        element: <Login />,
        meta: {
            requiresAuth: false,
            title: "登录页",
            key: "/login",
        },
    },
    {
        key: "/home",
        label: "主页",
        // element: <LayOut />,
        icon: <UnorderedListOutlined />,
        children: [
            {
                path: "/home",
                key: "/home",
                label: "主页",
                element: lazyLoad(
                    <AuthRouter>
                        <Home />
                    </AuthRouter>
                ),
            },
        ],
    },
    {
        key: "*",
        label: "404",
        // element: <LayOut />,
        children: [
            {
                path: "*",
                element: <>这里啥都没有</>,
            },
        ],
    },
];

const Router = () => {
    const router = useRoutes(routes);
    return router;
};

export default Router;
