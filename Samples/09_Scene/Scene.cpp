#include "Scene.h"
namespace course {
Scene MakeScene(unsigned level) {
    Scene scene;
    scene.materials={{{0.72f,0.76f,0.8f,1},0},{{1,0.42f,0.13f,1},1},{{0.17f,0.6f,1,1},0}};
    Node floor;floor.name="Floor";floor.mesh=1;floor.castsShadow=false;scene.add(floor);
    Node main;main.name=level>=8?"Imported model":"Cube";main.mesh=level>=8?2:0;main.material=1;
    main.local.position={0,1.2f,2};main.local.rotation={0,0.35f,0};scene.add(main);
    Node second;second.name="Blue cube";second.material=2;second.local.position={3,0.75f,3.5f};second.local.scale={.75f,.75f,.75f};scene.add(second);
    if(level>=9) {
        Node child;child.name="Child of model";child.parent=1;child.material=2;
        child.local.position={0,2.2f,0};child.local.scale={.3f,.3f,.3f};scene.add(child);
    }
    if(level>=14) for(int z=-8;z<=8;++z) for(int x=-8;x<=8;++x) {
        Node n;n.name="Grid cube";n.material=2;n.local.position={x*3.0f,.45f,z*3.0f+8};
        n.local.scale={.45f,.45f,.45f};scene.add(n);
    }
    return scene;
}
}
