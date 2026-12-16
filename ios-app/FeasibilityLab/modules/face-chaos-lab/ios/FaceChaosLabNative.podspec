Pod::Spec.new do |s|
  s.name = 'FaceChaosLabNative'
  s.version = '0.1.0'
  s.summary = 'Face Chaos on-device iOS feasibility lab'
  s.description = 'Camera, Vision landmarks, sound and composited recording feasibility test.'
  s.license = { :type => 'Proprietary' }
  s.author = 'Face Chaos'
  s.homepage = 'https://github.com/Topreach/facechaos'
  s.platforms = { :ios => '15.1' }
  s.source = { :git => 'https://github.com/Topreach/facechaos.git' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.dependency 'MediaPipeTasksVision', '0.10.21'
  s.frameworks = 'AVFoundation', 'Vision', 'Photos', 'AVKit', 'UIKit', 'CoreImage', 'JavaScriptCore', 'Speech'
  s.resource_bundles = { 'FaceChaosRules' => ['Resources/*.js', 'Resources/*.png', 'Resources/*.wav', 'Resources/*.json', 'Resources/*.task'] }
  s.swift_version = '5.9'
  s.source_files = '**/*.swift'
end
