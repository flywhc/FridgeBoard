import type { OrderShortcutPlatform } from './runtime'
import { PageHeader, PageShell } from './sharedUi'
import iosCreate from './assets/order-shortcuts/ios-create.png'
import iosSearch from './assets/order-shortcuts/ios-search.png'
import androidLauncher from './assets/order-shortcuts/android-launcher.png'
import androidShare from './assets/order-shortcuts/android-share.png'
import './orderShortcutGuide.css'

function IosInstructions() {
  return <>
    <p>用 iOS 16 或更新版本，在购物 App 的订单详情页运行指令。指令会截取当前屏幕，打开家常食橱并自动上传截图识别商品。</p>
    <section>
      <h2>创建指令</h2>
      <ol>
        <li>
          打开系统「快捷指令」，进入「所有快捷指令」，点右上角的 <strong>＋</strong>。
          <img src={iosCreate} width={640} height={191} alt="快捷指令列表右上角的加号" />
        </li>
        <li>
          点 <strong>搜索操作</strong>，输入「截屏」，添加「截屏」动作。
          <img src={iosSearch} width={640} height={200} alt="新建快捷指令下方的搜索操作栏" />
        </li>
        <li>
          再搜索并添加家常食橱的 <strong>识别订单截图</strong>。如果「截图」参数留空，点它，选「选择变量」，再点上方「截屏」动作的输出。
        </li>
        <li>
          点顶部指令名称旁的菜单，将它重命名为「识别购物单」，然后保存。
        </li>
      </ol>
    </section>
    <section>
      <h2>从购物 App 触发</h2>
      <p>打开系统「设置 → 辅助功能 → 触控 → 轻点背面」，选「轻点两下」或「轻点三下」，滑到「快捷指令」一栏，选刚创建的「识别购物单」。</p>
      <p>打开购物 App 的订单详情，确认商品清单已显示，再轻点 iPhone 背面。</p>
    </section>
  </>
}

function AndroidInstructions() {
  return <>
    <p>已有截图时，可以用桌面快捷方式选图，也可以把截图直接分享给家常食橱。</p>
    <section>
      <h2>添加桌面快捷方式</h2>
      <ol>
        <li>
          在主屏幕或应用列表长按「家常食橱」图标，找到 <strong>识别订单截图</strong>。
          <img src={androidLauncher} width={516} height={395} alt="长按家常食橱图标后弹出识别订单截图快捷方式，右侧显示加号" />
        </li>
        <li>长按这条快捷方式，将它拖到主屏幕空位。如果快捷方式旁有 <strong>＋</strong>，也可点 ＋ 按提示添加。</li>
        <li>给购物订单截屏后，点主屏幕上的快捷方式，再点 <strong>选择截图</strong>，从系统选图界面选择刚才的截图。</li>
      </ol>
      <p>快捷方式菜单随手机桌面而异。如果长按后没有此入口，可以用下面的分享方式。</p>
    </section>
    <section>
      <h2>从系统截图分享</h2>
      <p>给订单详情截屏，点截图预览里的 <strong>分享</strong>，在应用列表里选「家常食橱」。预览已关闭时，可打开相册分享同一张截图。</p>
      <img src={androidShare} width={640} height={174} alt="系统分享面板的应用列表，家常食橱图标和名称已圈出" />
    </section>
  </>
}

export function OrderShortcutGuide({ platform, onBack }: { platform: OrderShortcutPlatform; onBack: () => void }) {
  return <PageShell className="p7-shell" header={<PageHeader title="快捷指令" onBack={onBack} />} bodyClassName="p7-scroll order-shortcut-guide">
    {platform === 'ios' ? <IosInstructions /> : <AndroidInstructions />}
    <section>
      <h2>{platform === 'ios' ? '核对商品' : '预览并识别'}</h2>
      {platform === 'ios'
        ? <p>家常食橱打开后会直接显示识别进度。识别完成后，核对商品，再点「添加」入库。</p>
        : <p>进入「识别订单」后，确认截图和目标冰箱，点 <strong>识别截图</strong>。核对识别出的商品，再点「添加」入库。</p>}
    </section>
  </PageShell>
}
