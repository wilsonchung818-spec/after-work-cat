# 下班后，我和猫

一个面向通勤、午休和下班后碎片时间的电子宠物 PWA 原型。

在线试玩：<https://wilsonchung818-spec.github.io/after-work-cat/>

## 首版包含

- 七种猫咪任选：波斯猫、布偶猫、暹罗猫、缅因猫、阿什拉猫、孟加拉豹猫、俄罗斯蓝猫
- 真实猫照片卡片与温柔、调皮的陪伴文案
- 陪猫互动、生活小关卡、消除与合成三类玩法
- 装扮与节日场景的体验预览（暂不接支付）
- 自愿观看广告的模拟流程，用于解锁第二只猫名额
- 可安装到安卓 Chrome 主屏幕的 PWA manifest + service worker

## 本地运行

```bash
npx serve .
```

需要 HTTPS 或 localhost 才能完整验证安装提示和 service worker。GitHub Pages 会自动满足 HTTPS。

## 手机上安装

用安卓 Chrome 打开在线试玩地址，点击右上角菜单，在菜单中选择“安装应用”或“添加到主屏幕”。安装后可以像普通 App 一样从手机桌面打开。
