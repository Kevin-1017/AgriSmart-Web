import React, { useState, useImperativeHandle, forwardRef } from "react";
import { View } from "@tarojs/components";
import { useNavbarHeight } from "@/hooks/useNavbarHeight";
import CustomNavbar from "@/components/CustomNavbar";
import CustomTabbar from "@/components/CustomTabbar";
import { Notify } from "@nutui/nutui-react-taro";
import { NetworkError } from "@nutui/icons-react-taro";
import "./index.scss";

export interface PageLayoutRef {
  showErrMsg: (msg) => void;
  showSucMsg: (msg) => void;
}

interface PageLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
}

const PageLayout = forwardRef<PageLayoutRef, PageLayoutProps>(
  ({ children, title = "", showBack = false }, ref) => {
    const { navHeight } = useNavbarHeight();
    const [msgShow, SetMsgShow] = useState(false);
    const [msg, SetMsg] = useState("");
    const [msgStatus, setMsgStatus] = useState(true);

    // 暴露方法给父组件
    useImperativeHandle(
      ref,
      () => ({
        showErrMsg: (msg: string) => {
          SetMsgShow(true);
          SetMsg(msg);
          setMsgStatus(false);
        },
        showSucMsg: (msg: string) => {
          SetMsgShow(true);
          SetMsg(msg);
          setMsgStatus(true);
        },
      }),
      [],
    );

    return (
      <>
        <View
          className="page-layout"
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            paddingTop: `${navHeight}px`,
            paddingBottom: "60px",
          }}
        >
          <CustomNavbar title={title} showBack={showBack} />
          <View
            className="page-content"
            style={
              {
                flex: 1,
                overflow: "auto",
                position: "relative",
                zIndex: 1,
                "--nav-height": `${navHeight}px`,
              } as React.CSSProperties
            }
          >
            <Notify
              className="custom-notify"
              visible={msgShow}
              leftIcon={
                <NetworkError color={msgStatus ? "#2bff0fff" : "#ff0f23"} />
              }
              distance={navHeight}
              onClose={() => SetMsgShow(false)}
            >
              {msg}
            </Notify>
            {children}
          </View>
        </View>
        <CustomTabbar />
      </>
    );
  },
);

export default PageLayout;
