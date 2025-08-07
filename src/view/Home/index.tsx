import useBearStore from "@/store"

export default function Home() {

    const bears = useBearStore((state) => state.bears)
    return (
        <div className="text-3xl font-bold underline">Home {bears}</div>
    )
}