import 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'ec-canvas': {
        id?: string;
        'canvas-id'?: string;
        ec?: {
          onInit?: (canvas: any, width: number, height: number, dpr: number) => any;
          lazyLoad?: boolean;
          disableTouch?: boolean;
        };
        [key: string]: any;
      };
    }
  }
}

declare module '*.min.js' {
  const content: any;
  export default content;
}

declare module '*.js' {
  const content: any;
  export default content;
}
