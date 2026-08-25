allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

val newBuildDir: Directory =
    rootProject.layout.buildDirectory
        .dir("../../build")
        .get()
rootProject.layout.buildDirectory.value(newBuildDir)

subprojects {
    val newSubprojectBuildDir: Directory = newBuildDir.dir(project.name)
    project.layout.buildDirectory.value(newSubprojectBuildDir)
}
subprojects {
    project.evaluationDependsOn(":app")
}

// 有些套件（home_widget 0.9.0）自己沒設 jvmTarget，預設 1.8 但 inline 了
// JVM 11 的 bytecode，release 編譯會直接失敗。統一拉到 app 用的 17。
subprojects {
    tasks.withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompile>().configureEach {
        compilerOptions {
            jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
        }
    }
    // Java 也要一起拉到 17，不然會撞 "Inconsistent JVM-target compatibility
    // between Java and Kotlin tasks"。一定要放在 afterEvaluate：套件自己的
    // android { compileOptions { 1.8 } } 是在 evaluate 當下跑的，早設會被蓋掉。
    // 只處理還沒評估的套件專案；:app 在上面的 evaluationDependsOn 就評估完、
    // compileOptions 已經 finalize 了，而它本來就自己設 17，跳過即可。
    if (!state.executed) {
        afterEvaluate {
            (extensions.findByName("android") as? com.android.build.gradle.BaseExtension)
                ?.compileOptions {
                    sourceCompatibility = JavaVersion.VERSION_17
                    targetCompatibility = JavaVersion.VERSION_17
                }
        }
    }

    // home_widget 0.9.0 相依寫成 glance-appwidget:1.+，上游一發 alpha 就會被抓進來。
    // 1.3.0-alpha02 要 AGP 9.1（我們是 8.11.1），會直接 build 失敗 —— 釘在 stable。
    configurations.configureEach {
        resolutionStrategy {
            force("androidx.glance:glance-appwidget:1.1.1")
        }
    }
}

tasks.register<Delete>("clean") {
    delete(rootProject.layout.buildDirectory)
}
