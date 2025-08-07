interface IndexConfig {
    name: string; // 索引名称
    keyPath: string | string[]; // 索引字段路径
    options?: IDBIndexParameters; // 索引配置（如唯一性）
}

interface StoreConfig {
    name: string; // 对象存储名称
    keyPath?: string; // 主键路径（可选）
    autoIncrement?: boolean; // 是否自增主键
    indexes?: IndexConfig[]; // 索引配置
}

export interface DBConfig {
    dbName: string; // 数据库名称
    version: number; // 数据库版本
    stores: StoreConfig[]; // 对象存储配置
}
