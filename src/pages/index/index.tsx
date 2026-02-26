import { View, Text } from "@tarojs/components";
import { useLoad } from "@tarojs/taro";
import { Button } from "@nutui/nutui-react-taro";
import "./index.scss";

export default function Index() {
  useLoad(() => {
    console.log("Page loaded.");
  });

  return (
    <View className="index">
      <Text>Hello wor2ldq23!</Text>
      <Button openType="share">Share</Button>
    </View>
  );
}
