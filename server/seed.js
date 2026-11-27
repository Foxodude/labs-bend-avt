const database = db.getSiblingDB('test1');

if (!database.getCollectionNames().includes('Books')) {
  database.createCollection('Books');
}

database.users.updateOne(
  { name: 'OtherName' },
  { $setOnInsert: { name: 'OtherName' } },
  { upsert: true }
);

printjson(database.getCollectionNames());
printjson(database.users.find().toArray());
print(database.users.countDocuments());
