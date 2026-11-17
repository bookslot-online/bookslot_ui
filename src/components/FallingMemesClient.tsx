// "use client"
//
// import dynamic from "next/dynamic"
// import type { ComponentType } from "react"
// import type { FallingMemesProps } from "./FallingMemes"
//
// const FallingMemesDynamic =
//     dynamic(() => import("./FallingMemes"), { ssr: false }) as unknown as ComponentType<FallingMemesProps>
//
// export default function FallingMemesClient(props: FallingMemesProps) {
//     return <FallingMemesDynamic {...props} />
// }