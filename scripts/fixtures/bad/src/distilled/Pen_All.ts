export class Pen {
  Bullet_name = new SList(["悪い銃", "生成物弾", "信号弾"]);
  Buff_name = new SList(["怒り"]);
  constructor() {
    this.costumes = [
      { name: "*Gun", assetFile: "a.svg" },
      { name: "Font a", assetFile: "d.svg" },
      { name: "*悪い銃", assetFile: "b.svg" },
      { name: "@悪い銃", assetFile: "g.svg" },
    ];
  }
}
