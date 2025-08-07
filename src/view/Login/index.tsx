import useBearStore from "@/store"

export default function Login() {
    const customerSetBear = useBearStore((state) => state.setABear)

    const bears = useBearStore((state) => state.bears)
    return (
        <div className="text-3xl font-bold underline">
            <div onClick={() => { customerSetBear(100) }} >设置100 {bears}</div>
        </div>
    )
}