/* eslint-disable @next/next/no-img-element */
import NextImage, { type ImageProps } from "next/image";
import type {
  CSSProperties,
  ImgHTMLAttributes,
  MouseEventHandler,
} from "react";
import { isVideoUrl } from "@/lib/image-utils";

interface MediaVideoProps {
  src: string;
  alt?: string;
  /** Clip trong bài viết có nút điều khiển; banner, slide thì tự phát lặp */
  controls?: boolean;
  className?: string;
  style?: CSSProperties;
  width?: number | string;
  height?: number | string;
  onClick?: MouseEventHandler<HTMLVideoElement>;
}

export function MediaVideo({ alt, controls, ...rest }: MediaVideoProps) {
  return (
    <video
      {...rest}
      aria-label={alt}
      controls={controls}
      autoPlay={!controls}
      loop={!controls}
      muted={!controls}
      playsInline
      preload="metadata"
    />
  );
}

/** Thay cho next/image: URL là clip thì phát <video> */
export default function MediaImage({
  controls,
  ...props
}: ImageProps & { controls?: boolean }) {
  const { src, alt, fill, className, style, width, height } = props;
  if (typeof src === "string" && isVideoUrl(src)) {
    return (
      <MediaVideo
        src={src}
        alt={alt}
        controls={controls}
        className={className}
        style={
          fill
            ? {
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                ...style,
              }
            : style
        }
        width={width}
        height={height}
        onClick={props.onClick as MouseEventHandler | undefined}
      />
    );
  }
  return <NextImage {...props} />;
}

/** Thay cho <img> */
export function MediaImg({
  controls,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { controls?: boolean }) {
  const { src, alt, className, style, width, height, onClick } = props;
  if (typeof src === "string" && isVideoUrl(src)) {
    return (
      <MediaVideo
        src={src}
        alt={alt}
        controls={controls}
        className={className}
        style={style}
        width={width}
        height={height}
        onClick={onClick as MouseEventHandler | undefined}
      />
    );
  }
  return <img {...props} alt={alt} />;
}
