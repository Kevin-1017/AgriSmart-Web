import { useRef } from "react";
import ECharts, { EchartsHandle } from "taro-react-echarts";
import * as echarts from "echarts";

interface EchartsProps {
  option: any;
  style?: React.CSSProperties;
  isPage?: boolean;
}

const Echarts: React.FC<EchartsProps> = ({ option, style, isPage }) => {
  const echartsRef = useRef<EchartsHandle>(null);
  const onEvents = {
    // 可以在这里添加事件处理器
  };

  return (
    <ECharts
      option={option}
      notMerge={true}
      lazyUpdate={false}
      style={{ width: "100%", height: "100%", ...style }}
      isPage={isPage ?? true}
      onEvents={onEvents}
      echarts={echarts}
      ref={echartsRef}
      // echarts实例初始化后的回调
      opts={{ renderer: "canvas" }}
    />
  );
};

export default Echarts;
