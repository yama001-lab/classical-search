import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// 署名鍵は公開リポジトリに置かない。keystore.properties の場所は -Pkeystore=... で渡す
val signing = providers.gradleProperty("keystore").orNull?.let { path ->
    val f = file(path)
    Properties().apply { f.inputStream().use(::load) } to f.parentFile
}

android {
    namespace = "io.github.yama001lab.classicalsearch"
    compileSdk = 36

    defaultConfig {
        applicationId = "io.github.yama001lab.classicalsearch"
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
        buildConfigField("String", "SITE", "\"https://yama001-lab.github.io/classical-search/\"")
    }

    buildFeatures { buildConfig = true }

    signingConfigs {
        signing?.let { (p, dir) ->
            create("release") {
                storeFile = dir.resolve(p.getProperty("storeFile"))
                storePassword = p.getProperty("storePassword")
                keyAlias = p.getProperty("keyAlias")
                keyPassword = p.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            signingConfig = signingConfigs.findByName("release")
        }
        debug {
            // PCの http.server を adb reverse 経由で開く
            applicationIdSuffix = ".debug"
            buildConfigField("String", "SITE", "\"http://127.0.0.1:5173/\"")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) }
}

dependencies {
    implementation("androidx.browser:browser:1.9.0")
    implementation("androidx.activity:activity:1.11.0")
    implementation("androidx.core:core:1.17.0")
    testImplementation("junit:junit:4.13.2")
}
