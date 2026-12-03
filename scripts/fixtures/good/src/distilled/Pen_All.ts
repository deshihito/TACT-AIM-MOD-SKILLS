export class Pen {
  Bullet_name = new SList(["テスト銃", "信号弾"]);
  Buff_name = new SList(["怒り"]);
  constructor() {
    this.costumes = [
      { name: "*Gun", assetFile: "a.svg" },
      { name: "*テスト銃", assetFile: "b.svg" },
      { name: "*信号弾", assetFile: "c.svg" },
      { name: "Font a", assetFile: "d.svg" },
      { name: ":テスト銃", assetFile: "e.svg" },
      { name: ":信号弾", assetFile: "f.svg" },
      { name: "@テスト銃", assetFile: "g.svg" },
      { name: "テスト銃", assetFile: "h.svg" },
      { name: "^怒り", assetFile: "i.svg" },
      { name: "Testcat banner", assetFile: "j.svg" },
    ];
  }
}
