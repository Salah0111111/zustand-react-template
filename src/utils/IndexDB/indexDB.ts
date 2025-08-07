import type { DBConfig } from "./types";

class IndexedDBService {
    private db: IDBDatabase | null = null;

    constructor(dbConfig?: DBConfig) {
        if(!dbConfig) return
        this.initDB(dbConfig);      // 初始化数据库
    }

    // 初始化数据库
    public initDB(config: DBConfig): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(config.dbName, config.version);

            request.onsuccess = (event: Event) => {
                this.db = (event.target as IDBRequest).result;
                resolve();
            };

            request.onerror = (event: any) => {
                reject(`数据库初始化失败: ${event.target.error}`);
            };

            request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
                const db = (event.target as IDBRequest).result;
                this.db = db;

                // 根据配置创建对象存储和索引
                for (const storeConfig of config.stores) {
                    if (!db.objectStoreNames.contains(storeConfig.name)) {
                        // 创建对象存储
                        const store = db.createObjectStore(storeConfig.name, {
                            keyPath: storeConfig.keyPath,
                            autoIncrement: storeConfig.autoIncrement,
                        });

                        // 创建索引
                        if (storeConfig.indexes) {
                            for (const index of storeConfig.indexes) {
                                store.createIndex(index.name, index.keyPath, index.options || {});
                            }
                        }
                    }
                }
            };
        });
    }
    

    // 添加数据，允许传入自定义 storeName 和 key 字段
    public async add<T>(data: T, storeName: string, keyName: keyof T): Promise<void> {
        if (!this.db) return

        const transaction = this.db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        const key = data[keyName]; // 获取传入的 key 名作为主键
        const request = store.add(data); // 添加数据

        request.onsuccess = () => {
            console.log('数据添加成功');
        };

        request.onerror = (event) => {
            console.error('添加数据失败', event);
        };
    }

    // 查询数据，允许传入自定义 storeName 和 key 字段
    public async get<T>(key: string, storeName: string, _keyName: keyof T): Promise<T | null> {
        if (!this.db) {
            console.error('数据库未初始化');
            return null;
        }

        const transaction = this.db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);

        const request = store.get(key); // 根据动态传入的 key 查询数据

        return new Promise((resolve, reject) => {
            request.onsuccess = (event) => {
                resolve((event.target as IDBRequest).result);
            };

            request.onerror = (_event:Event) => {
                reject('查询数据失败');
            };
        });
    }


    /**
     * 
     * @param { String } dbName  数据库名字
     * @param { String } storeName 表名
     * @returns
     */
    public deleteStore(dbName: string, storeName: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(dbName, 2);  // 增加版本号来触发升级

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBRequest).result;
                const store = db.objectStoreNames.contains(storeName);

                if (store) {
                    db.deleteObjectStore(storeName);  // 删除对象存储
                    resolve();
                } else {
                    reject(new Error(`Store ${storeName} does not exist.`));
                }
            };

            request.onerror = (event) => {
                console.error(`Error deleting store ${storeName}:`, event);
                reject(event);
            };
        });
    }

    // 更新数据，允许传入自定义 storeName 和 key 字段
    public async update<T>(data: T, storeName: string, keyName: keyof T): Promise<void> {
        if (!this.db) {
            console.error('数据库未初始化');
            return;
        }

        const transaction = this.db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        const key = data[keyName]; // 获取动态传入的 key 值
        const request = store.put(data); // 使用 put 来更新数据

        request.onsuccess = () => {
            console.log('数据更新成功');
        };

        request.onerror = (event) => {
            console.error('更新数据失败', event);
        };
    }

    // 删除数据，允许传入自定义 storeName 和 key 字段
    public async delete<T>(key: string, storeName: string, _keyName: keyof T): Promise<void> {
        if (!this.db) return

        const transaction = this.db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        const request = store.delete(key); // 根据动态传入的 key 删除数据

        request.onsuccess = () => {
            console.log('数据删除成功');
        };

        request.onerror = (event) => {
            console.error('删除数据失败', event);
        };
    }

    /**
     * @description 删除指定数据库
     * @param { String } dbName 数据库库名
     * @returns
     */
    public deleteDatabase(dbName: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.deleteDatabase(dbName);

            request.onsuccess = () => {
                console.log(`Database ${dbName} has been deleted successfully.`);
                resolve();
            };

            request.onerror = (event) => {
                console.error(`Error deleting database ${dbName}:`, event);
                reject(event);
            };

            request.onblocked = () => {
                console.warn(`Database ${dbName} deletion is blocked.`);
            };
        });
    }
}


export default IndexedDBService